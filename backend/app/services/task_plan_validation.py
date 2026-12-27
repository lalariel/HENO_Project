import math
from collections.abc import Mapping, Sequence
from typing import Any

from app.models.challenge_publish import TaskPlanValidationResult


# These field names match our draft contract for the upcoming tasks table.
TASK_TITLE_FIELD = "title"
TASK_DAY_FIELD = "day_number"
TASK_WEEK_FIELD = "week_number"
TASK_FREQUENCY_FIELD = "frequency"


def validate_task_plan(
    tasks: Sequence[Mapping[str, Any]],
    challenge_duration_days: int | None = None,
    plan_approved: bool = False,
) -> TaskPlanValidationResult:
    errors: list[str] = []

    if plan_approved is not True:
        errors.append("Task plan must be approved before publishing")

    if not tasks:
        errors.append("At least one task is required before publishing")

    for idx, task in enumerate(tasks, start=1):
        if not isinstance(task, Mapping):
            errors.append(f"Task #{idx} has an invalid format")
            continue

        title = task.get(TASK_TITLE_FIELD)
        if not isinstance(title, str) or not title.strip():
            errors.append(f"Task #{idx} is missing a title")

        day_number = task.get(TASK_DAY_FIELD)
        if day_number is not None:
            if (
                isinstance(day_number, bool)
                or not isinstance(day_number, int)
                or day_number < 1
            ):
                errors.append(f"Task #{idx} has an invalid day number")
            elif (
                challenge_duration_days is not None
                and challenge_duration_days > 0
                and day_number > challenge_duration_days
            ):
                errors.append(
                    f"Task #{idx} day number exceeds the challenge duration"
                )

        week_number = task.get(TASK_WEEK_FIELD)
        if week_number is not None:
            if (
                isinstance(week_number, bool)
                or not isinstance(week_number, int)
                or week_number < 1
            ):
                errors.append(f"Task #{idx} has an invalid week number")
            elif (
                challenge_duration_days is not None
                and challenge_duration_days > 0
                and week_number > math.ceil(challenge_duration_days / 7)
            ):
                errors.append(
                    f"Task #{idx} week number exceeds the challenge duration"
                )

        frequency = task.get(TASK_FREQUENCY_FIELD)
        if frequency is not None and (
            not isinstance(frequency, str) or not frequency.strip()
        ):
            errors.append(f"Task #{idx} has an invalid frequency")

    return TaskPlanValidationResult(
        is_valid=len(errors) == 0,
        task_count=len(tasks),
        plan_approved=plan_approved,
        errors=errors,
    )
