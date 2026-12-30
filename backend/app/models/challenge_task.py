from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator


class ChallengeTaskCreate(BaseModel):
    title: str = Field(min_length=1)
    description: str | None = None

    day_number: int | None = Field(default=None, ge=1)
    week_number: int | None = Field(default=None, ge=1)

    frequency: Literal["once", "daily", "weekly"] = "once"

    measurement_unit: str | None = None
    target_value: float | None = Field(
        default=None, ge=0, allow_inf_nan=False
    )

    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True,
    )

    @model_validator(mode="after")
    def validate_task(self):
        if (self.day_number is None) == (self.week_number is None):
            raise ValueError(
                "Exactly one of day_number or week_number is required"
            )

        if self.target_value is not None and not self.measurement_unit:
            raise ValueError(
                "Measurement unit is required when target value is set"
            )

        return self
