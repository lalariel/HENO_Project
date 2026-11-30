from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.services.supabase_client import get_supabase
from fastapi import HTTPException
from app.routes.challenges import router as challenges_router

app = FastAPI(title="HENO API")
app.include_router(challenges_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {"message": "HENO Backend is running"}


@app.get("/health")
def health_check():
    return {"status": "ok"}

@app.get("/health/database")
def database_health_check():
    try:
        supabase = get_supabase()

        supabase.table("challenges").select("id").limit(1).execute()

        return {
            "status": "ok",
            "database": "connected"
        }

    except Exception as e:
        print(f"Database error: {type(e).__name__}: {e}", flush=True)

    raise HTTPException(
        status_code=503,
        detail="Database connection failed"
    )