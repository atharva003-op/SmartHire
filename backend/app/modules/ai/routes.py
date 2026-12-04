"""AI module blueprint (Phase 1 status check + Phase 3/4 extension points)."""

from flask import Blueprint
from app.modules.ai.provider import get_ai_provider
from app.utils.responses import success_response
from app.utils.security import auth_required

ai_bp = Blueprint("ai", __name__)


@ai_bp.get("/status")
@auth_required
def ai_status():
    """Return active AI provider status (live Gemini vs Demo/Mock mode)."""
    provider = get_ai_provider()
    return success_response(
        {
            **provider.health_info(),
            "phase": "Phase 3/4 scheduled",
        },
        "AI provider status retrieved.",
    )
