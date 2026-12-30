import logging

from fastapi import APIRouter, Depends, HTTPException
from postgrest.exceptions import APIError
from httpx import RequestError

from app.models.challenge import ChallengeCreate
from app.services.supabase_client import get_supabase
from app.services.auth import get_current_user_id


logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/challenges",
    tags=["Challenges"],
)


@router.post("", status_code=201)
def create_challenge(
    challenge: ChallengeCreate,
    user_id: str = Depends(get_current_user_id),
):
    try:
        supabase = get_supabase()

        challenge_data = challenge.model_dump(
            mode="json", exclude={"tasks"}
        )

        challenge_data["creator_id"] = user_id
        challenge_data["status"] = "draft"

        if challenge.tasks:
            # PostgreSQL function executes both inserts in a single transaction.
            response = supabase.rpc(
                "create_challenge_with_tasks",
                {
                    "p_challenge": challenge_data,
                    "p_tasks": [task.model_dump(mode="json") for task in challenge.tasks],
                },
            ).execute()
            if not isinstance(response.data, dict) or not response.data.get("id"):
                raise HTTPException(status_code=500, detail="Challenge was not created")
            return response.data

        response = (
            supabase
            .table("challenges")
            .insert(challenge_data)
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=500,
                detail="Challenge was not created",
            )

        return {**response.data[0], "tasks": []}

    except HTTPException:
        raise

    except APIError as error:
        logger.warning(
            "Database error code: %s",
            error.code,
        )

        if error.code == "23505":
            raise HTTPException(
                status_code=409,
                detail="Challenge conflicts with existing data",
            )

        if error.code in (
            "23502", "23503", "23514", "22P02"
        ):
            raise HTTPException(
                status_code=422,
                detail="Invalid challenge data",
            )

        if error.code == "42501":
            raise HTTPException(
                status_code=403,
                detail="Permission denied",
            )

        raise HTTPException(
            status_code=500,
            detail="Database operation failed",
        )

    except RequestError:
        logger.warning("Database connection failed")

        raise HTTPException(
            status_code=503,
            detail="Database service unavailable",
        )

    except Exception as error:
        logger.error(
            "Unexpected error: %s",
            type(error).__name__,
        )

        raise HTTPException(
            status_code=500,
            detail="Failed to create challenge",
        )