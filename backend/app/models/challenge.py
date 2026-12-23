from datetime import date
from typing import Literal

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

    # Optional fields
    task_frequency: str | None = None
    start_date: date | None = None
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

        if (
            self.start_date is not None
            and self.end_date is not None
            and self.end_date < self.start_date
        ):
            raise ValueError(
                "End date cannot precede start date"
            )

        if (
            self.min_participants is not None
            and self.max_participants is not None
            and self.max_participants < self.min_participants
        ):
            raise ValueError(
                "Maximum participants cannot be less "
                "than minimum participants"
            )

        return self