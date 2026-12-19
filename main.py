import json
import os
from typing import Optional

from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from google.genai import types

load_dotenv()

app = FastAPI(title="CraftConnect AI API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5500", "http://localhost:5500",
                   "http://127.0.0.1:3000", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"project": "CraftConnect AI", "status": "running"}

@app.get("/health")
def health():
    return {"status": "ok", "ai_configured": bool(os.getenv("GEMINI_API_KEY"))}

@app.post("/api/catalog/generate")
async def generate_catalog(
    image: UploadFile = File(...),
    notes: str = Form(""),
    language: str = Form("English")
):
    allowed = {"image/jpeg", "image/png", "image/webp"}
    if image.content_type not in allowed:
        raise HTTPException(status_code=400, detail="Upload a JPG, PNG or WEBP image.")
    raw = await image.read()
    if len(raw) > 8 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Image must be smaller than 8 MB.")

    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=503,
            detail="Gemini API key is not configured. Add GEMINI_API_KEY to backend/.env."
        )

    prompt = f"""
You help marginalized Indian artisans create honest product listings.
Analyze the attached product photograph. Additional artisan notes: {notes or "None"}.
Write the output in {language}. Return ONLY valid JSON with these keys:
title (short product name), category (one concise craft category),
description (clear factual product description; do not invent material, origin,
technique, certification or dimensions not supported by the photo/notes),
suggested_price (integer INR estimate; if evidence is insufficient, return 0),
tags (array of 3-6 short strings).
For suggested_price, make a cautious indicative estimate only. Do not claim it
is a verified market price. Do not invent the artisan's identity or location.
"""
    try:
        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(
            model=os.getenv("GEMINI_MODEL", "gemini-2.5-flash"),
            contents=[
                prompt,
                types.Part.from_bytes(data=raw, mime_type=image.content_type)
            ],
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.3
            )
        )
        text = response.text or ""
        result = json.loads(text)
        required = ["title", "category", "description", "suggested_price", "tags"]
        if not all(key in result for key in required):
            raise ValueError("AI response is missing required catalog fields.")
        return result
    except json.JSONDecodeError:
        raise HTTPException(status_code=502, detail="AI returned an unreadable response. Please try again.")
    except Exception as exc:
        # Do not expose API keys or environment values to the browser.
        raise HTTPException(status_code=502, detail=f"AI request failed: {type(exc).__name__}. Check backend terminal.")
