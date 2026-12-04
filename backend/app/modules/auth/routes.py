"""Authentication REST API blueprint."""

from flask import Blueprint, g, request

from app.modules.auth.service import (
    authenticate_user,
    build_user_bundle,
    register_fresher,
    register_hr,
    request_password_reset,
    reset_password_with_token,
    revoke_session,
)
from app.utils.responses import error_response, success_response
from app.utils.security import auth_required

auth_bp = Blueprint("auth", __name__)


@auth_bp.post("/signup/fresher")
def signup_fresher():
    """Register a new Fresher account."""
    payload = request.get_json(silent=True) or {}
    data, err, status = register_fresher(payload)
    if err:
        return error_response(err["message"], status, err.get("errors"))
    return success_response(data, "Fresher account created successfully.", status)


@auth_bp.post("/signup/hr")
def signup_hr():
    """Register a new HR / Recruiter account."""
    payload = request.get_json(silent=True) or {}
    data, err, status = register_hr(payload)
    if err:
        return error_response(err["message"], status, err.get("errors"))
    return success_response(data, "HR account created successfully.", status)


@auth_bp.post("/login")
def login():
    """Authenticate an existing Fresher or HR user."""
    payload = request.get_json(silent=True) or {}
    email = payload.get("email", "")
    password = payload.get("password", "")
    if not email or not password:
        return error_response("Email and password are required.", 422)

    data, err_msg, status = authenticate_user(email, password)
    if err_msg:
        return error_response(err_msg, status)
    return success_response(data, "Logged in successfully.", 200)


@auth_bp.post("/logout")
@auth_required
def logout():
    """Revoke the current JWT session."""
    claims = g.token_claims
    revoke_session(claims["jti"], g.current_user["id"], claims["exp"])
    return success_response(None, "Logged out successfully.", 200)


@auth_bp.get("/me")
@auth_required
def me():
    """Return the authenticated user's profile bundle."""
    user = build_user_bundle(g.current_user["id"])
    return success_response({"user": user}, "Authenticated user fetched.", 200)


@auth_bp.post("/forgot-password")
def forgot_password():
    """Initiate a password reset flow."""
    payload = request.get_json(silent=True) or {}
    email = payload.get("email", "")
    if not email:
        return error_response("Email address is required.", 422)
    result = request_password_reset(email)
    return success_response(result, result["message"], 200)


@auth_bp.post("/reset-password")
def reset_password():
    """Complete password reset using a valid reset token."""
    payload = request.get_json(silent=True) or {}
    token = payload.get("token", "")
    new_password = payload.get("new_password", "")
    if not token or not new_password:
        return error_response("Reset token and new password are required.", 422)

    ok, msg, status = reset_password_with_token(token, new_password)
    if not ok:
        return error_response(msg, status)
    return success_response(None, msg, status)
