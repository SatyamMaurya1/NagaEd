from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.groq_client import suggest_usernames
from app.models import UsernameSuggestionRequest, UsernameSuggestionResponse


app = FastAPI(
    title="NagaEd Username AI Service",
    description="Suggests creative usernames from learner interests using the Groq API.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", tags=["health"])
async def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post(
    "/api/suggest-username",
    response_model=UsernameSuggestionResponse,
    tags=["username suggestions"],
)
async def suggest_username(payload: UsernameSuggestionRequest) -> UsernameSuggestionResponse:
    suggestions = await suggest_usernames(payload.interests)
    return UsernameSuggestionResponse(suggestions=suggestions)
