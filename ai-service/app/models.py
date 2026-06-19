from typing import Annotated

from pydantic import BaseModel, Field, field_validator


class UsernameSuggestionRequest(BaseModel):
    interests: Annotated[
        list[str],
        Field(
            min_length=1,
            max_length=10,
            description="One to ten interests to guide username generation.",
            examples=[["music", "science", "teaching"]],
        ),
    ]

    @field_validator("interests")
    @classmethod
    def normalize_interests(cls, interests: list[str]) -> list[str]:
        cleaned = [interest.strip() for interest in interests if interest.strip()]

        if not cleaned:
            raise ValueError("At least one non-empty interest is required")

        for interest in cleaned:
            if len(interest) < 2 or len(interest) > 40:
                raise ValueError("Each interest must be between 2 and 40 characters")

        return cleaned


class UsernameSuggestionResponse(BaseModel):
    suggestions: Annotated[
        list[str],
        Field(
            min_length=3,
            max_length=3,
            description="Exactly three unique username suggestions.",
            examples=[["OrbitTutor", "MelodyMentor", "ScienceSprout"]],
        ),
    ]
