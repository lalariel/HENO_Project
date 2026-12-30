from typing import Literal

from pydantic import BaseModel, ConfigDict


class ChallengeTaskCreate(BaseModel):
    title: str
    description: str | None = None

    day_number: int | None = None
    week_number: int | None = None

    frequency: Literal["once", "daily", "weekly"] = "once"

    measurement_unit: str | None = None
    target_value: float | None = None

    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True,
    )
