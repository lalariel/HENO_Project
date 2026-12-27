import unittest

from pydantic import ValidationError

from app.models.challenge_publish import PublishChallengeRequest
from app.services.task_plan_validation import validate_task_plan


class TestTaskPlanValidation(unittest.TestCase):
    def test_valid_plan_with_multiple_tasks(self):
        result = validate_task_plan(
            [
                {"title": "Walk", "day_number": 1, "frequency": "daily"},
                {"title": "Review progress", "week_number": 2},
            ],
            challenge_duration_days=14,
            plan_approved=True,
        )

        self.assertTrue(result.is_valid)
        self.assertEqual(result.task_count, 2)
        self.assertTrue(result.plan_approved)
        self.assertEqual(result.errors, [])

    def test_unapproved_plan(self):
        result = validate_task_plan(
            [{"title": "Walk"}],
            plan_approved=False,
        )

        self.assertEqual(
            result.errors,
            ["Task plan must be approved before publishing"],
        )

    def test_empty_tasks(self):
        result = validate_task_plan([], plan_approved=True)

        self.assertEqual(
            result.errors,
            ["At least one task is required before publishing"],
        )

    def test_unapproved_empty_plan_returns_both_errors(self):
        result = validate_task_plan([])

        self.assertEqual(
            result.errors,
            [
                "Task plan must be approved before publishing",
                "At least one task is required before publishing",
            ],
        )

    def test_non_mapping_task_entry(self):
        result = validate_task_plan([None], plan_approved=True)

        self.assertEqual(result.errors, ["Task #1 has an invalid format"])

    def test_missing_and_whitespace_only_titles(self):
        for task in ({}, {"title": " \t "}):
            with self.subTest(task=task):
                result = validate_task_plan([task], plan_approved=True)
                self.assertEqual(
                    result.errors,
                    ["Task #1 is missing a title"],
                )

    def test_invalid_day_numbers(self):
        invalid_days = (0, -1, True, 11)

        for day_number in invalid_days:
            with self.subTest(day_number=day_number):
                result = validate_task_plan(
                    [{"title": "Walk", "day_number": day_number}],
                    challenge_duration_days=10,
                    plan_approved=True,
                )
                self.assertFalse(result.is_valid)
                self.assertTrue(
                    any("Task #1" in error for error in result.errors)
                )

    def test_day_number_at_duration_boundary_is_valid(self):
        result = validate_task_plan(
            [{"title": "Walk", "day_number": 10}],
            challenge_duration_days=10,
            plan_approved=True,
        )

        self.assertTrue(result.is_valid)
        self.assertEqual(result.errors, [])

    def test_invalid_week_numbers(self):
        invalid_weeks = (0, True, 3)

        for week_number in invalid_weeks:
            with self.subTest(week_number=week_number):
                result = validate_task_plan(
                    [{"title": "Walk", "week_number": week_number}],
                    challenge_duration_days=10,
                    plan_approved=True,
                )
                self.assertFalse(result.is_valid)
                self.assertTrue(
                    any("Task #1" in error for error in result.errors)
                )

    def test_week_number_at_rounded_duration_boundary_is_valid(self):
        result = validate_task_plan(
            [{"title": "Walk", "week_number": 2}],
            challenge_duration_days=10,
            plan_approved=True,
        )

        self.assertTrue(result.is_valid)
        self.assertEqual(result.errors, [])

    def test_empty_and_whitespace_frequencies_are_invalid(self):
        for frequency in ("", " \t "):
            with self.subTest(frequency=frequency):
                result = validate_task_plan(
                    [{"title": "Walk", "frequency": frequency}],
                    plan_approved=True,
                )
                self.assertEqual(
                    result.errors,
                    ["Task #1 has an invalid frequency"],
                )

    def test_omitted_and_none_frequency_are_valid(self):
        for task in ({"title": "Walk"}, {"title": "Walk", "frequency": None}):
            with self.subTest(task=task):
                result = validate_task_plan([task], plan_approved=True)
                self.assertTrue(result.is_valid)
                self.assertEqual(result.errors, [])

    def test_publish_request_requires_explicit_approval(self):
        request = PublishChallengeRequest.model_validate(
            {"plan_approved": True}
        )

        self.assertTrue(request.plan_approved)

        with self.assertRaises(ValidationError):
            PublishChallengeRequest.model_validate({})

    def test_publish_request_rejects_unknown_fields(self):
        with self.assertRaises(ValidationError):
            PublishChallengeRequest.model_validate(
                {"plan_approved": True, "unexpected": "value"}
            )


if __name__ == "__main__":
    unittest.main()
