from fastapi import APIRouter, Depends, HTTPException

from app.models.challenge import ChallengeCreate
from app.services.supabase_client import get_supabase
from app.services.auth import get_current_user_id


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
            mode="json"
        )

        challenge_data["creator_id"] = user_id
        challenge_data["status"] = "draft"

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

        return response.data[0]

    except HTTPException:
        raise

    except Exception as error:
        print(
            f"Create challenge error: {type(error).__name__}",
            flush=True,
        )

        raise HTTPException(
            status_code=500,
            detail="Failed to create challenge",
        )