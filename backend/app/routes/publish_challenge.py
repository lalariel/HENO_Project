import logging
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from httpx import RequestError
from postgrest.exceptions import APIError

from app.models.challenge_publish import PublishChallengeRequest
from app.models.challenge_status import ChallengeStatus, can_transition
from app.services.auth import get_current_user_id
from app.services.supabase_client import get_supabase
from app.services.task_plan_validation import validate_task_plan


logger = logging.getLogger(__name__)

# These constants match the challenge publishing contract.
CHALLENGES_TABLE = "challenges"
TASKS_TABLE = "challenge_tasks"
DRAFT_STATUS = ChallengeStatus.DRAFT.value
PUBLISHED_STATUS = ChallengeStatus.PUBLISHED.value

router = APIRouter(tags=["Challenges"])


@router.post("/challenges/{challenge_id}/publish")
def publish_challenge(
    challenge_id: UUID,
    payload: PublishChallengeRequest,
    user_id: str = Depends(get_current_user_id),
):
    try:
        supabase = get_supabase()

        challenge_response = (
            supabase.table(CHALLENGES_TABLE)
            .select("id, creator_id, duration_days, status")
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

        if challenge.get("creator_id") != user_id:
            raise HTTPException(
                status_code=403,
                detail="Permission denied",
            )

        if challenge.get("status") == PUBLISHED_STATUS:
            raise HTTPException(
                status_code=409,
                detail="Challenge is already published",
            )

        if not can_transition(challenge.get("status"), PUBLISHED_STATUS):
            raise HTTPException(
                status_code=409,
                detail="Only draft challenges can be published",
            )

        tasks_response = (
            supabase.table(TASKS_TABLE)
            .select("*")
            .eq("challenge_id", str(challenge_id))
            .execute()
        )
        tasks = tasks_response.data or []

        validation = validate_task_plan(
            tasks=tasks,
            challenge_duration_days=challenge.get("duration_days"),
            plan_approved=payload.plan_approved,
        )

        if not validation.is_valid:
            raise HTTPException(
                status_code=422,
                detail={
                    "message": "Task plan validation failed",
                    "errors": validation.errors,
                },
            )

        update_response = (
            supabase.table(CHALLENGES_TABLE)
            .update({"status": PUBLISHED_STATUS})
            .eq("id", str(challenge_id))
            .eq("creator_id", user_id)
            .eq("status", DRAFT_STATUS)
            .execute()
        )

        if not update_response.data:
            raise HTTPException(
                status_code=409,
                detail="Challenge status changed before publishing could complete",
            )

        # TODO (US 6 AC #4): Register creator_id as the first participant and admin once the participants table migration is merged.
        return {
            "message": "Challenge published successfully",
            "challenge": update_response.data[0],
        }

    except HTTPException:
        raise

    except APIError as error:
        logger.warning("Database error code: %s", error.code)

        if error.code in ("42P01", "PGRST205"):
            raise HTTPException(
                status_code=503,
                detail="Tasks storage is not available yet",
            )

        if error.code == "23505":
            raise HTTPException(
                status_code=409,
                detail="Challenge conflicts with existing data",
            )

        if error.code in ("23502", "23503", "23514", "22P02"):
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
            detail="Failed to publish challenge",
        )

