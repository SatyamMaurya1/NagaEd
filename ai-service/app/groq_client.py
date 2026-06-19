import json
import os
import re

import httpx
from fastapi import HTTPException


GROQ_CHAT_COMPLETIONS_URL = "https://api.groq.com/openai/v1/chat/completions"


def _extract_suggestions(content: str) -> list[str]:
    try:
        parsed = json.loads(content)
        suggestions = parsed.get("suggestions", [])
    except json.JSONDecodeError:
        suggestions = re.findall(r"[A-Za-z][A-Za-z0-9_]{2,31}", content)

    unique = []
    seen = set()
    for suggestion in suggestions:
        normalized = str(suggestion).strip().replace(" ", "")
        if normalized and normalized.lower() not in seen:
            seen.add(normalized.lower())
            unique.append(normalized)

    return unique[:3]


async def suggest_usernames(interests: list[str]) -> list[str]:
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key or api_key.startswith("replace-with"):
        raise HTTPException(status_code=503, detail="GROQ_API_KEY is not configured")

    model = os.getenv("GROQ_MODEL", "llama-3.1-8b-instant")
    prompt = (
        "Suggest exactly 3 unique, creative usernames for a learner profile. "
        "Base them on these interests: "
        f"{', '.join(interests)}. "
        "Rules: 3 to 24 characters each, no spaces, no offensive terms, no explanations. "
        'Return only valid JSON in this shape: {"suggestions":["name1","name2","name3"]}.'
    )

    payload = {
        "model": model,
        "messages": [
            {
                "role": "system",
                "content": "You create concise username ideas and respond with strict JSON only.",
            },
            {"role": "user", "content": prompt},
        ],
        "temperature": 0.8,
        "max_tokens": 120,
        "response_format": {"type": "json_object"},
    }

    try:
        async with httpx.AsyncClient(timeout=20) as client:
            response = await client.post(
                GROQ_CHAT_COMPLETIONS_URL,
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json",
                },
                json=payload,
            )
            response.raise_for_status()
    except httpx.HTTPStatusError as error:
        raise HTTPException(status_code=502, detail="Groq API returned an error") from error
    except httpx.HTTPError as error:
        raise HTTPException(status_code=502, detail="Could not reach Groq API") from error

    content = response.json()["choices"][0]["message"]["content"]
    suggestions = _extract_suggestions(content)

    if len(suggestions) != 3:
        raise HTTPException(status_code=502, detail="Groq response did not include three valid suggestions")

    return suggestions
