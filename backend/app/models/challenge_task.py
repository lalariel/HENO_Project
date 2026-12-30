from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator


class ChallengeTaskCreate(BaseModel):
    title: str = Field(min_length=1)
    description: str | None = None

    day_number: int | None = Field(default=None, ge=1, strict=True)
    week_number: int | None = Field(default=None, ge=1, strict=True)

    frequency: Literal["once", "daily", "weekly", "challenge"] = "once"
    frequency_count: int | None = Field(default=None, ge=1, strict=True)
    task_kind: Literal["execution", "quantitative"] | None = None

    measurement_unit: str | None = None
    target_value: float | None = Field(
        default=None, ge=0, allow_inf_nan=False, strict=True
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

        if not self.measurement_unit:
            self.measurement_unit = None
        # Accept older callers that identified quantitative tasks through the unit.
        if self.task_kind is None:
            self.task_kind = "quantitative" if self.measurement_unit else "execution"
        if self.task_kind == "quantitative" and not self.measurement_unit:
            raise ValueError("Measurement unit is required for quantitative tasks")
        if self.task_kind == "execution" and (self.measurement_unit or self.target_value is not None):
            raise ValueError("Execution tasks cannot have a measurement or target")
        if self.frequency == "weekly":
            if self.frequency_count is None:
                self.frequency_count = 1  # legacy weekly callers
            if self.frequency_count > 7:
                raise ValueError("Weekly frequency count must not exceed 7")
        elif self.frequency == "challenge":
            if self.frequency_count is None:
                raise ValueError("Challenge frequency count is required")
        elif self.frequency_count is not None:
            raise ValueError("Frequency count is not allowed for daily or once tasks")
        return self

    def validate_duration(self, duration: int) -> None:
        start = self.day_number if self.day_number is not None else (self.week_number - 1) * 7 + 1
        if start > duration:
            raise ValueError("Task start exceeds challenge duration")
        if self.frequency == "challenge" and self.frequency_count > duration - start + 1:
            raise ValueError("Task frequency count exceeds remaining challenge days")
