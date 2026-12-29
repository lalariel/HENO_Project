import unittest
from unittest.mock import MagicMock, patch

from fastapi import FastAPI
from fastapi.testclient import TestClient
from httpx import RequestError
from postgrest.exceptions import APIError

from app.routes.publish_challenge import router
from app.services.auth import get_current_user_id


app = FastAPI()
app.include_router(router)

client = TestClient(app)

USER_ID = "11111111-1111-4111-8111-111111111111"
CHALLENGE_ID = "22222222-2222-4222-8222-222222222222"


class TestPublishChallenge(unittest.TestCase):
    def setUp(self):
        app.dependency_overrides[get_current_user_id] = (
            lambda: USER_ID
        )
        self.payload = {"plan_approved": True}

    def tearDown(self):
        app.dependency_overrides.clear()

    def configure_database(
        self,
        challenge=None,
        tasks=None,
        update_data=None,
    ):
        database = MagicMock()
        challenge_table = MagicMock()
        tasks_table = MagicMock()
        database.table.side_effect = {
            "challenges": challenge_table,
            "challenge_tasks": tasks_table,
        }.__getitem__

        challenge_query = challenge_table.select.return_value
        challenge_query.eq.return_value.limit.return_value.execute.return_value.data = (
            [challenge] if challenge is not None else []
        )

        tasks_query = tasks_table.select.return_value
        tasks_query.eq.return_value.execute.return_value.data = tasks or []

        update_query = challenge_table.update.return_value
        update_query.eq.return_value = update_query
        update_query.execute.return_value.data = update_data

        return database, challenge_table, tasks_table, update_query

    def make_challenge(self, **overrides):
        return {
            "id": CHALLENGE_ID,
            "creator_id": USER_ID,
            "duration_days": 10,
            "status": "draft",
            **overrides,
        }

    @patch("app.routes.publish_challenge.get_supabase")
    def test_publish_success_and_status_update_filters(self, mock_supabase):
        published = self.make_challenge(status="published")
        database, challenge_table, _, update_query = self.configure_database(
            challenge=self.make_challenge(),
            tasks=[
                {
                    "title": "Walk",
                    "day_number": 10,
                    "frequency": "once",
                }
            ],
            update_data=[published],
        )
        mock_supabase.return_value = database

        response = client.post(
            f"/challenges/{CHALLENGE_ID}/publish",
            json=self.payload,
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json(),
            {
                "message": "Challenge published successfully",
                "challenge": published,
            },
        )
        challenge_table.update.assert_called_once_with(
            {"status": "published"}
        )
        self.assertEqual(
            update_query.eq.call_args_list[0].args,
            ("id", CHALLENGE_ID),
        )
        self.assertEqual(
            update_query.eq.call_args_list[1].args,
            ("creator_id", USER_ID),
        )
        self.assertEqual(
            update_query.eq.call_args_list[2].args,
            ("status", "draft"),
        )

    def test_unauthenticated_user(self):
        app.dependency_overrides.clear()

        response = client.post(
            f"/challenges/{CHALLENGE_ID}/publish",
            json=self.payload,
        )

        self.assertEqual(response.status_code, 401)

    def test_invalid_uuid(self):
        response = client.post(
            "/challenges/not-a-uuid/publish",
            json=self.payload,
        )

        self.assertEqual(response.status_code, 422)

    def test_missing_approval_and_unknown_field(self):
        for payload in ({}, {"plan_approved": True, "extra": "value"}):
            with self.subTest(payload=payload):
                response = client.post(
                    f"/challenges/{CHALLENGE_ID}/publish",
                    json=payload,
                )
                self.assertEqual(response.status_code, 422)

    @patch("app.routes.publish_challenge.get_supabase")
    def test_challenge_not_found(self, mock_supabase):
        database, _, _, _ = self.configure_database()
        mock_supabase.return_value = database

        response = client.post(
            f"/challenges/{CHALLENGE_ID}/publish",
            json=self.payload,
        )

        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.json()["detail"], "Challenge not found")

    @patch("app.routes.publish_challenge.get_supabase")
    def test_non_creator_cannot_publish(self, mock_supabase):
        database, challenge_table, _, _ = self.configure_database(
            challenge=self.make_challenge(creator_id="another-user"),
        )
        mock_supabase.return_value = database

        response = client.post(
            f"/challenges/{CHALLENGE_ID}/publish",
            json=self.payload,
        )

        self.assertEqual(response.status_code, 403)
        challenge_table.update.assert_not_called()

    @patch("app.routes.publish_challenge.get_supabase")
    def test_already_published_challenge_cannot_publish(self, mock_supabase):
        database, challenge_table, _, _ = self.configure_database(
            challenge=self.make_challenge(status="published"),
        )
        mock_supabase.return_value = database

        response = client.post(
            f"/challenges/{CHALLENGE_ID}/publish",
            json=self.payload,
        )

        self.assertEqual(response.status_code, 409)
        self.assertEqual(
            response.json()["detail"],
            "Challenge is already published",
        )
        challenge_table.update.assert_not_called()

    @patch("app.routes.publish_challenge.get_supabase")
    def test_non_draft_challenge_cannot_publish(self, mock_supabase):
        database, challenge_table, _, _ = self.configure_database(
            challenge=self.make_challenge(status="archived"),
        )
        mock_supabase.return_value = database

        response = client.post(
            f"/challenges/{CHALLENGE_ID}/publish",
            json=self.payload,
        )

        self.assertEqual(response.status_code, 409)
        self.assertEqual(
            response.json()["detail"],
            "Only draft challenges can be published",
        )
        challenge_table.update.assert_not_called()

    @patch("app.routes.publish_challenge.get_supabase")
    def test_unapproved_plan_returns_validation_errors(self, mock_supabase):
        database, challenge_table, _, _ = self.configure_database(
            challenge=self.make_challenge(),
            tasks=[
                {
                    "title": "Walk",
                    "day_number": 1,
                    "frequency": "once",
                }
            ],
        )
        mock_supabase.return_value = database

        response = client.post(
            f"/challenges/{CHALLENGE_ID}/publish",
            json={"plan_approved": False},
        )

        self.assertEqual(response.status_code, 422)
        self.assertIn("errors", response.json()["detail"])
        challenge_table.update.assert_not_called()

    @patch("app.routes.publish_challenge.get_supabase")
    def test_empty_task_list_returns_validation_errors(self, mock_supabase):
        database, challenge_table, _, _ = self.configure_database(
            challenge=self.make_challenge(),
        )
        mock_supabase.return_value = database

        response = client.post(
            f"/challenges/{CHALLENGE_ID}/publish",
            json=self.payload,
        )

        self.assertEqual(response.status_code, 422)
        self.assertIn("errors", response.json()["detail"])
        challenge_table.update.assert_not_called()

    @patch("app.routes.publish_challenge.get_supabase")
    def test_invalid_task_does_not_update_challenge(self, mock_supabase):
        database, challenge_table, _, _ = self.configure_database(
            challenge=self.make_challenge(),
            tasks=[
                {
                    "title": "Walk",
                    "day_number": 11,
                    "frequency": "once",
                }
            ],
        )
        mock_supabase.return_value = database

        response = client.post(
            f"/challenges/{CHALLENGE_ID}/publish",
            json=self.payload,
        )

        self.assertEqual(response.status_code, 422)
        self.assertIn("errors", response.json()["detail"])
        challenge_table.update.assert_not_called()

    @patch("app.routes.publish_challenge.get_supabase")
    def test_race_condition_returns_conflict(self, mock_supabase):
        database, _, _, _ = self.configure_database(
            challenge=self.make_challenge(),
            tasks=[
                {
                    "title": "Walk",
                    "day_number": 1,
                    "frequency": "once",
                }
            ],
            update_data=[],
        )
        mock_supabase.return_value = database

        response = client.post(
            f"/challenges/{CHALLENGE_ID}/publish",
            json=self.payload,
        )

        self.assertEqual(response.status_code, 409)
        self.assertEqual(
            response.json()["detail"],
            "Challenge status changed before publishing could complete",
        )

    @patch("app.routes.publish_challenge.get_supabase")
    def test_missing_tasks_table_returns_service_unavailable(
        self,
        mock_supabase,
    ):
        for code in ("42P01", "PGRST205"):
            with self.subTest(code=code):
                database, _, tasks_table, _ = self.configure_database(
                    challenge=self.make_challenge(),
                )
                tasks_table.select.side_effect = APIError(
                    {
                        "code": code,
                        "message": "Tasks table is unavailable",
                        "details": "",
                        "hint": "",
                    }
                )
                mock_supabase.return_value = database

                response = client.post(
                    f"/challenges/{CHALLENGE_ID}/publish",
                    json=self.payload,
                )

                self.assertEqual(response.status_code, 503)
                self.assertEqual(
                    response.json()["detail"],
                    "Tasks storage is not available yet",
                )

    @patch("app.routes.publish_challenge.get_supabase")
    def test_database_request_error_returns_service_unavailable(
        self,
        mock_supabase,
    ):
        database, _, tasks_table, _ = self.configure_database(
            challenge=self.make_challenge(),
        )
        tasks_table.select.side_effect = RequestError(
            "Connection failed"
        )
        mock_supabase.return_value = database

        response = client.post(
            f"/challenges/{CHALLENGE_ID}/publish",
            json=self.payload,
        )

        self.assertEqual(response.status_code, 503)
        self.assertEqual(
            response.json()["detail"],
            "Database service unavailable",
        )


if __name__ == "__main__":
    unittest.main()
