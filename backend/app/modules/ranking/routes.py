"""Candidate ranking blueprint (Phase 3 extension point)."""

from flask import Blueprint
from app.utils.responses import success_response
from app.utils.security import role_required

ranking_bp = Blueprint("ranking", __name__)


@ranking_bp.get("/status")
@role_required("hr")
def ranking_module_status():
    """Report Phase 3 candidate ranking engine contract readiness."""
    return success_response(
        {
            "phase": "Phase 3",
            "ready": False,
            "scoring_dimensions": [
                "technical_skills",
                "relevant_projects",
                "educational_eligibility",
                "internship_experience",
                "certifications",
                "practical_experience",
            ],
            "message": "Transparent 0-100 AI-assisted candidate ranking will be enabled in Phase 3.",
        },
        "Ranking module status.",
    )
