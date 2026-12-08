
"""AI module routes for status and resume analysis."""

import logging

from flask import Blueprint, g

from app.db import query_one
from app.modules.ai.provider import get_ai_provider
from app.modules.ai.resume_analyzer import analyze_resume
from app.utils.responses import success_response, error_response
from app.utils.security import auth_required, role_required

ai_bp = Blueprint("ai", __name__)
logger = logging.getLogger(__name__)


@ai_bp.get("/status")
@auth_required
def ai_status():
    provider = get_ai_provider()

    return success_response(
        {
            **provider.health_info(),
            "phase": "Phase 2 - AI Resume Analysis",
        },
        "AI provider status retrieved.",
    )


@ai_bp.post("/analyze-resume")
@role_required("fresher")
def analyze_fresher_resume():
    user_id = g.current_user["id"]

    resume = query_one(
        """
        SELECT id, original_filename, extracted_text
        FROM resumes
        WHERE fresher_user_id = %s
          AND is_primary = TRUE
        ORDER BY uploaded_at DESC
        LIMIT 1
        """,
        (user_id,),
    )

    if not resume:
        return error_response("Please upload a resume first.", 404)

    if not resume.get("extracted_text"):
        return error_response("No extracted resume text is available.", 422)

    try:
        analysis = analyze_resume(resume["extracted_text"])

        return success_response(
            {
                "resume_id": resume["id"],
                "filename": resume["original_filename"],
                "analysis": analysis,
            },
            "Resume analysed successfully.",
        )

    except Exception:
        logger.exception("AI resume analysis failed.")
        return error_response(
            "Resume analysis failed. Please try again.",
            502,
        )
