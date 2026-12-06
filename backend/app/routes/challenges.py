from fastapi import APIRouter, HTTPException
from app.models.challenge import ChallengeCreate
from app.services.supabase_client import get_supabase


router = APIRouter(
    prefix="/challenges",
    tags=["Challenges"]
)


@router.post("", status_code=201)
def create_challenge(challenge: ChallengeCreate):
    try:
        supabase = get_supabase()

        response = (
            supabase.table("challenges")
            .insert(challenge.model_dump())
            .execute()
        )

        return response.data[0]

    except Exception as e:
        print(f"Create challenge error: {type(e).__name__}", flush=True)

        raise HTTPException(
            status_code=500,
            detail="Failed to create challenge"
        )