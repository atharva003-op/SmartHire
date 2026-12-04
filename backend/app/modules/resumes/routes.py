"""Resume upload & text extraction blueprint (Phase 2/3 extension point)."""

from flask import Blueprint
from app.utils.responses import success_response
from app.utils.security import role_required

resumes_bp = Blueprint("resumes", __name__)


@resumes_bp.get("/status")
@role_required("fresher")
def resume_module_status():
    """Report Phase 2 resume upload contract readiness."""
    return success_response(
        {
            "phase": "Phase 2",
            "supported_formats": ["pdf", "docx"],
            "ready": False,
            "message": "Resume upload and PDF/DOCX extraction will be enabled in Phase 2.",
        },
        "Resume module status.",
    )
