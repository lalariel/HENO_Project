import math
from collections.abc import Mapping, Sequence
from decimal import Decimal
from typing import Any

from app.models.challenge_publish import TaskPlanValidationResult


# These field names match the challenge_tasks table.
TASK_TITLE_FIELD = "title"
TASK_DAY_FIELD = "day_number"
TASK_WEEK_FIELD = "week_number"
TASK_FREQUENCY_FIELD = "frequency"
TASK_MEASUREMENT_UNIT_FIELD = "measurement_unit"
TASK_TARGET_VALUE_FIELD = "target_value"
VALID_TASK_FREQUENCIES = {"once", "daily", "weekly"}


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
        week_number = task.get(TASK_WEEK_FIELD)
        if (day_number is None) == (week_number is None):
            errors.append(
                f"Task #{idx} must specify exactly one of day number or week number"
            )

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
        if not isinstance(frequency, str) or frequency not in VALID_TASK_FREQUENCIES:
            errors.append(f"Task #{idx} has an invalid frequency")

        target_value = task.get(TASK_TARGET_VALUE_FIELD)
        if target_value is not None:
            is_numeric = (
                not isinstance(target_value, bool)
                and isinstance(target_value, (int, float, Decimal))
            )
            try:
                is_finite = is_numeric and math.isfinite(target_value)
            except OverflowError:
                is_finite = isinstance(target_value, int) and not isinstance(
                    target_value, bool
                )

            if not is_finite or target_value < 0:
                errors.append(f"Task #{idx} has an invalid target value")

            measurement_unit = task.get(TASK_MEASUREMENT_UNIT_FIELD)
            if (
                not isinstance(measurement_unit, str)
                or not measurement_unit.strip()
            ):
                errors.append(f"Task #{idx} has an invalid measurement unit")

    return TaskPlanValidationResult(
        is_valid=len(errors) == 0,
        task_count=len(tasks),
        plan_approved=plan_approved,
        errors=errors,
    )
