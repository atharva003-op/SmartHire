"""Interview scheduling blueprint (Phase 5 extension point)."""

from flask import Blueprint
from app.utils.responses import success_response
from app.utils.security import auth_required

interviews_bp = Blueprint("interviews", __name__)


@interviews_bp.get("/status")
@auth_required
def interviews_module_status():
    """Report Phase 5 interview scheduling readiness."""
    return success_response(
        {
            "phase": "Phase 5",
            "ready": False,
            "supported_platforms": ["google_meet", "zoom", "teams", "custom"],
            "message": "External meeting-link interview management will be enabled in Phase 5.",
        },
        "Interviews module status.",
    )
