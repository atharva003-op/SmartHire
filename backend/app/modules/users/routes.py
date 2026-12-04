"""Fresher user & dashboard REST API blueprint."""

from flask import Blueprint, g, request
from app.modules.auth.service import build_user_bundle
from app.modules.users.service import get_fresher_dashboard_data, update_fresher_profile
from app.utils.responses import error_response, success_response
from app.utils.security import role_required

users_bp = Blueprint("users", __name__)


@users_bp.get("/dashboard")
@role_required("fresher")
def fresher_dashboard():
    """Return Phase 1 Fresher dashboard summary."""
    data = get_fresher_dashboard_data(g.current_user["id"])
    return success_response(data, "Fresher dashboard loaded.")


@users_bp.get("/profile")
@role_required("fresher")
def get_profile():
    """Return authenticated fresher's profile."""
    user = build_user_bundle(g.current_user["id"])
    return success_response({"user": user}, "Profile loaded.")


@users_bp.put("/profile")
@role_required("fresher")
def put_profile():
    """Update authenticated fresher's profile."""
    payload = request.get_json(silent=True) or {}
    try:
        updated = update_fresher_profile(g.current_user["id"], payload)
    except ValueError as exc:
        return error_response(str(exc), 404)
    return success_response({"user": updated}, "Profile updated successfully.")
