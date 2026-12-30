import unittest
from unittest.mock import MagicMock, patch

from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.routes.challenges import router as challenge_router
from app.routes.challenge_tasks import router as task_router
from app.services.auth import get_current_user_id

app = FastAPI()
app.include_router(challenge_router)
app.include_router(task_router)
client = TestClient(app)
USER = "11111111-1111-4111-8111-111111111111"
CHALLENGE = "22222222-2222-4222-8222-222222222222"


class TestManualTaskPlan(unittest.TestCase):
    def setUp(self):
        app.dependency_overrides[get_current_user_id] = lambda: USER
        self.payload = {
            "name": "Reading", "description": "Read", "goal": "Practice",
            "category": "Learning", "duration_days": 14, "start_date": "2027-01-01",
            "tasks": [
                {"title": "Read", "task_kind": "quantitative", "measurement_unit": "pages",
                 "target_value": 10, "week_number": 2, "frequency": "weekly", "frequency_count": 3},
                {"title": "Walk", "task_kind": "execution", "day_number": 1, "frequency": "daily"},
                {"title": "Finish", "task_kind": "execution", "day_number": 13,
                 "frequency": "challenge", "frequency_count": 2},
            ],
        }

    def tearDown(self):
        app.dependency_overrides.clear()

    @patch("app.routes.challenges.get_supabase")
    def test_atomic_save(self, mock_supabase):
        db = mock_supabase.return_value
        saved = {"id": CHALLENGE, "status": "draft", "tasks": self.payload["tasks"]}
        db.rpc.return_value.execute.return_value.data = saved
        result = client.post("/challenges", json=self.payload)
        self.assertEqual(result.status_code, 201)
        self.assertEqual(result.json(), saved)
        name, args = db.rpc.call_args.args
        self.assertEqual(name, "create_challenge_with_tasks")
        self.assertEqual(args["p_challenge"]["creator_id"], USER)
        self.assertEqual(args["p_challenge"]["status"], "draft")
        self.assertEqual(len(args["p_tasks"]), 3)
        self.assertEqual(args["p_tasks"][0]["frequency_count"], 3)
        db.table.assert_not_called()

    @patch("app.routes.challenges.get_supabase")
    def test_validation_before_database(self, mock_supabase):
        self.payload["tasks"][2]["frequency_count"] = 3
        result = client.post("/challenges", json=self.payload)
        self.assertEqual(result.status_code, 422)
        mock_supabase.assert_not_called()

    @patch("app.routes.challenges.get_supabase")
    def test_rpc_failure_has_no_independent_inserts(self, mock_supabase):
        db = mock_supabase.return_value
        db.rpc.return_value.execute.side_effect = RuntimeError("insert failed")
        result = client.post("/challenges", json=self.payload)
        self.assertEqual(result.status_code, 500)
        db.table.assert_not_called()

    @patch("app.routes.challenge_tasks.get_supabase")
    def test_read_requires_owner(self, mock_supabase):
        db = mock_supabase.return_value
        db.table.return_value.select.return_value.eq.return_value.limit.return_value.execute.return_value.data = [
            {"id": CHALLENGE, "creator_id": "another-owner"}
        ]
        result = client.get(f"/challenges/{CHALLENGE}/tasks")
        self.assertEqual(result.status_code, 403)
        db.table.assert_called_once_with("challenges")

    @patch("app.routes.challenge_tasks.get_supabase")
    def test_owner_reads_saved_tasks(self, mock_supabase):
        db = mock_supabase.return_value
        challenges, tasks = MagicMock(), MagicMock()
        db.table.side_effect = lambda name: challenges if name == "challenges" else tasks
        challenges.select.return_value.eq.return_value.limit.return_value.execute.return_value.data = [
            {"id": CHALLENGE, "creator_id": USER}
        ]
        tasks.select.return_value.eq.return_value.order.return_value.order.return_value.execute.return_value.data = self.payload["tasks"]
        result = client.get(f"/challenges/{CHALLENGE}/tasks")
        self.assertEqual(result.status_code, 200)
        self.assertEqual(result.json(), self.payload["tasks"])
