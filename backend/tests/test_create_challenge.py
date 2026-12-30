import unittest
from unittest.mock import MagicMock, patch

from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.routes.challenges import router
from app.services.auth import get_current_user_id


app = FastAPI()
app.include_router(router)

client = TestClient(app)

USER_ID = "11111111-1111-4111-8111-111111111111"


class TestCreateChallenge(unittest.TestCase):

    def setUp(self):
        app.dependency_overrides[get_current_user_id] = (
            lambda: USER_ID
        )

        self.payload = {
            "name": "Fitness Challenge",
            "description": "Daily exercise",
            "goal": "Improve fitness",
            "category": "Health",
            "duration_days": 30,
            "start_date": "2027-01-01",
            "challenge_type": "private",
            "min_participants": 1,
            "max_participants": 5,
        }

    def tearDown(self):
        app.dependency_overrides.clear()

    @patch("app.routes.challenges.get_supabase")
    def test_create_success(self, mock_supabase):
        database = MagicMock()
        mock_supabase.return_value = database

        expected = {
            **self.payload,
            "creator_id": USER_ID,
            "status": "draft",
        }

        database.table.return_value.insert.return_value.execute.return_value.data = [
            expected
        ]

        response = client.post(
            "/challenges",
            json=self.payload,
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()["status"], "draft")
        self.assertEqual(
            response.json()["creator_id"], USER_ID
        )

        inserted = (
            database.table.return_value
            .insert.call_args.args[0]
        )

        self.assertEqual(inserted["creator_id"], USER_ID)
        self.assertEqual(inserted["status"], "draft")
        self.assertEqual(inserted["end_date"], "2027-01-30")

    def test_missing_name(self):
        del self.payload["name"]
        response = client.post(
            "/challenges", json=self.payload
        )
        self.assertEqual(response.status_code, 422)

    def test_empty_description(self):
        self.payload["description"] = " "
        response = client.post(
            "/challenges", json=self.payload
        )
        self.assertEqual(response.status_code, 422)

    def test_invalid_duration(self):
        self.payload["duration_days"] = -5
        response = client.post(
            "/challenges", json=self.payload
        )
        self.assertEqual(response.status_code, 422)

    def test_missing_start_date(self):
        del self.payload["start_date"]
        response = client.post("/challenges", json=self.payload)
        self.assertEqual(response.status_code, 422)

    def test_end_date_must_match_duration(self):
        self.payload["end_date"] = "2027-01-31"
        response = client.post("/challenges", json=self.payload)
        self.assertEqual(response.status_code, 422)

    def test_invalid_dates(self):
        self.payload["start_date"] = "2027-02-01"
        self.payload["end_date"] = "2027-01-01"

        response = client.post(
            "/challenges", json=self.payload
        )
        self.assertEqual(response.status_code, 422)

    def test_invalid_participant_range(self):
        self.payload["min_participants"] = 10
        self.payload["max_participants"] = 2

        response = client.post(
            "/challenges", json=self.payload
        )
        self.assertEqual(response.status_code, 422)

    def test_invalid_challenge_type(self):
        self.payload["challenge_type"] = "invalid"

        response = client.post(
            "/challenges", json=self.payload
        )
        self.assertEqual(response.status_code, 422)

    def test_unauthenticated_user(self):
        app.dependency_overrides.clear()

        response = client.post(
            "/challenges", json=self.payload
        )
        self.assertEqual(response.status_code, 401)

    def test_fake_creator_id(self):
        self.payload["creator_id"] = "another-user"

        response = client.post(
            "/challenges", json=self.payload
        )
        self.assertEqual(response.status_code, 422)

    def test_client_cannot_set_status(self):
        self.payload["status"] = "published"

        response = client.post(
            "/challenges", json=self.payload
        )
        self.assertEqual(response.status_code, 422)


if __name__ == "__main__":
    unittest.main()