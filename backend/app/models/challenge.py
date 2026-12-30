from datetime import date, timedelta
from typing import Literal

from app.models.challenge_task import ChallengeTaskCreate

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    model_validator,
)


class ChallengeCreate(BaseModel):
    model_config = ConfigDict(
        str_strip_whitespace=True,
        extra="forbid",
    )

    # Required fields
    name: str = Field(min_length=1)
    description: str = Field(min_length=1)
    goal: str = Field(min_length=1)
    category: str = Field(min_length=1)
    duration_days: int = Field(gt=0)

    tasks: list[ChallengeTaskCreate] = Field(default_factory=list)

    # Optional fields
    task_frequency: str | None = None
    start_date: date
    end_date: date | None = None
    tags: list[str] = Field(default_factory=list)

    challenge_type: Literal[
        "private", "group", "public"
    ] = "private"

    min_participants: int | None = Field(
        default=None, gt=0
    )

    max_participants: int | None = Field(
        default=None, gt=0
    )

    @model_validator(mode="after")
    def validate_challenge(self):

        try:
            calculated_end = self.start_date + timedelta(days=self.duration_days - 1)
        except OverflowError as error:
            raise ValueError("Challenge dates exceed the supported range") from error
        if self.end_date is not None and self.end_date != calculated_end:
            raise ValueError("End date must match the start date and duration")
        self.end_date = calculated_end

        if (
            self.min_participants is not None
            and self.max_participants is not None
            and self.max_participants < self.min_participants
        ):
            raise ValueError(
                "Maximum participants cannot be less "
                "than minimum participants"
            )

        for task in self.tasks:
            task.validate_duration(self.duration_days)

        return self