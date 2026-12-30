import logging
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from httpx import RequestError
from postgrest.exceptions import APIError

from app.models.challenge_task import ChallengeTaskCreate
from app.services.auth import get_current_user_id
from app.services.supabase_client import get_supabase


logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/challenges",
    tags=["Challenge Tasks"],
)


@router.post("/{challenge_id}/tasks", status_code=201)
def create_challenge_task(
    challenge_id: UUID,
    task: ChallengeTaskCreate,
    user_id: str = Depends(get_current_user_id),
):
    try:
        supabase = get_supabase()

        challenge_response = (
            supabase.table("challenges")
            .select("id, creator_id, status, duration_days")
            .eq("id", str(challenge_id))
            .limit(1)
            .execute()
        )

        if not challenge_response.data:
            raise HTTPException(
                status_code=404,
                detail="Challenge not found",
            )

        challenge = challenge_response.data[0]

        if challenge["creator_id"] != user_id:
            raise HTTPException(
                status_code=403,
                detail="Permission denied",
            )

        if challenge["status"] != "draft":
            raise HTTPException(
                status_code=409,
                detail="Tasks can only be added to draft challenges",
            )

        duration = challenge["duration_days"]
        try:
            task.validate_duration(duration)
        except ValueError as error:
            raise HTTPException(status_code=422, detail=str(error)) from error

        if (
            task.day_number is not None
            and task.day_number > duration
        ):
            raise HTTPException(
                status_code=422,
                detail="Task day exceeds challenge duration",
            )

        if (
            task.week_number is not None
            and task.week_number > (duration + 6) // 7
        ):
            raise HTTPException(
                status_code=422,
                detail="Task week exceeds challenge duration",
            )

        task_data = task.model_dump(mode="json")
        task_data["challenge_id"] = str(challenge_id)

        response = (
            supabase.table("challenge_tasks")
            .insert(task_data)
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=500,
                detail="Task was not created",
            )

        return response.data[0]

    except HTTPException:
        raise

    except APIError as error:
        logger.warning("Database error code: %s", error.code)

        if error.code in ("23502", "23503", "23514", "22P02"):
            raise HTTPException(
                status_code=422,
                detail="Invalid task data",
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
        raise HTTPException(
            status_code=503,
            detail="Database service unavailable",
        )

    except Exception as error:
        logger.error("Unexpected error: %s", type(error).__name__)

        raise HTTPException(
            status_code=500,
            detail="Failed to create task",
        )



@router.get("/{challenge_id}/tasks")
def get_challenge_tasks(
    challenge_id: UUID,
    user_id: str = Depends(get_current_user_id),
):
    try:
        supabase = get_supabase()
        challenge = (
            supabase.table("challenges")
            .select("id, creator_id")
            .eq("id", str(challenge_id))
            .limit(1)
            .execute()
        )
        if not challenge.data:
            raise HTTPException(status_code=404, detail="Challenge not found")
        if challenge.data[0]["creator_id"] != user_id:
            raise HTTPException(status_code=403, detail="Permission denied")
        result = (
            supabase.table("challenge_tasks")
            .select("*")
            .eq("challenge_id", str(challenge_id))
            .order("created_at")
            .order("id")
            .execute()
        )
        return result.data or []
    except HTTPException:
        raise
    except RequestError:
        raise HTTPException(status_code=503, detail="Database service unavailable")
    except APIError:
        logger.exception("Unable to load challenge tasks")
        raise HTTPException(status_code=500, detail="Failed to fetch challenge tasks")
