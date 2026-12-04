"""HR / Recruiter REST API blueprint."""

from flask import Blueprint, g
from app.modules.hr.service import get_candidates_by_domain, get_hr_dashboard_data
from app.utils.responses import error_response, success_response
from app.utils.security import role_required

hr_bp = Blueprint("hr", __name__)


@hr_bp.get("/dashboard")
@role_required("hr")
def hr_dashboard():
    """Return Phase 1 HR dashboard summary and analytics."""
    data = get_hr_dashboard_data(g.current_user["id"])
    return success_response(data, "HR dashboard loaded.")


@hr_bp.get("/domains/<string:slug>/candidates")
@role_required("hr")
def domain_candidates(slug: str):
    """Return fresher candidates registered under a specific job domain."""
    result = get_candidates_by_domain(slug)
    if result is None:
        return error_response("Job domain not found.", 404)
    return success_response(result, "Domain candidates loaded.")
