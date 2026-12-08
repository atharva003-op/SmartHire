
"""Gemini-powered resume analysis service."""

import json
import re

from app.modules.ai.provider import get_ai_provider


def analyze_resume(resume_text):
    """Analyse extracted resume text and return structured feedback."""

    if not resume_text or not resume_text.strip():
        raise ValueError("Resume text is empty.")

    provider = get_ai_provider()

    prompt = f"""
You are an expert technical recruiter and career advisor.

Analyse the following fresher resume carefully.

Return ONLY valid JSON with exactly these keys:

{{
  "resume_score": 0,
  "detected_skills": [],
  "strengths": [],
  "weaknesses": [],
  "missing_skills": [],
  "recommended_roles": [],
  "improvement_suggestions": []
}}

Rules:
- resume_score must be an integer between 0 and 100.
- detected_skills must contain skills actually supported by the resume.
- missing_skills should contain relevant skills that would improve suitability
  for the recommended roles, not skills falsely claimed as absent.
- Be constructive and specific.
- Do not invent qualifications, projects or experience.
- Return JSON only, without Markdown fences.

RESUME:
{resume_text[:25000]}
"""

    response_text = provider.generate_text(prompt)

    # Remove optional Markdown code fences.
    cleaned = re.sub(
        r"^```(?:json)?\s*|\s*```$",
        "",
        response_text.strip(),
        flags=re.IGNORECASE
    )

    try:
        result = json.loads(cleaned)
    except json.JSONDecodeError as exc:
        raise ValueError("Gemini returned invalid analysis JSON.") from exc

    required_keys = {
        "resume_score",
        "detected_skills",
        "strengths",
        "weaknesses",
        "missing_skills",
        "recommended_roles",
        "improvement_suggestions",
    }

    if not required_keys.issubset(result):
        raise ValueError("AI analysis response is missing required fields.")

    score = result["resume_score"]

    if not isinstance(score, int) or not 0 <= score <= 100:
        raise ValueError("AI returned an invalid resume score.")

    for key in required_keys - {"resume_score"}:
        if not isinstance(result[key], list):
            raise ValueError(f"AI returned an invalid {key} field.")

    return result
