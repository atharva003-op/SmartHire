"""Authentication business logic for Fresher & HR accounts."""

import hashlib
import secrets
from datetime import datetime, timedelta, timezone
from typing import Any, Optional

from flask import current_app

from app.db import execute, query_one
from app.modules.notifications.email_service import send_email
from app.utils.security import create_access_token, hash_password, verify_password
from app.utils.validators import validate_email, validate_password, validate_required_fields


def compute_fresher_profile_completion(profile: dict[str, Any], has_resume: bool = False) -> int:
    """Calculate profile completion percentage (0-100) from completed profile sections."""
    core_fields = [
        "phone",
        "college_name",
        "degree",
        "graduation_year",
        "preferred_domain_label",
    ]
    optional_fields = ["headline", "bio", "github_url", "linkedin_url", "location"]

    score = 0
    for field in core_fields:
        if profile.get(field):
            score += 12  # 60% max for required signup info
    for field in optional_fields:
        if profile.get(field):
            score += 5   # 25% max for optional profile details
    if has_resume:
        score += 15      # 15% for uploaded resume
    return min(score, 100)


def build_user_bundle(user_id: int) -> Optional[dict[str, Any]]:
    """Load sanitized user record along with role-specific profile."""
    user = query_one(
        "SELECT id, full_name, email, role, is_active, email_verified, created_at FROM users WHERE id = %s",
        (user_id,),
    )
    if not user:
        return None

    user["is_active"] = bool(user["is_active"])
    user["email_verified"] = bool(user["email_verified"])

    if user["role"] == "fresher":
        profile = query_one(
            """
            SELECT fp.id, fp.phone, fp.college_name, fp.degree, fp.graduation_year,
                   fp.preferred_domain_id, COALESCE(jd.name, fp.preferred_domain_label) AS preferred_domain,
                   fp.headline, fp.bio, fp.portfolio_url, fp.github_url, fp.linkedin_url,
                   fp.location, fp.profile_completion
            FROM fresher_profiles fp
            LEFT JOIN job_domains jd ON jd.id = fp.preferred_domain_id
            WHERE fp.user_id = %s
            """,
            (user_id,),
        )
        user["profile"] = profile
    else:
        profile = query_one(
            """
            SELECT id, company_name, designation, company_registration_details,
                   verification_status, work_phone
            FROM hr_profiles
            WHERE user_id = %s
            """,
            (user_id,),
        )
        user["profile"] = profile

    return user


def register_fresher(payload: dict[str, Any]) -> tuple[Optional[dict[str, Any]], Optional[dict[str, Any]], int]:
    """Validate and register a Fresher user + profile + welcome notification."""
    required = [
        "full_name",
        "email",
        "password",
        "phone",
        "college_name",
        "degree",
        "graduation_year",
        "preferred_domain",
    ]
    errors = validate_required_fields(payload, required)
    if not errors and not validate_email(payload["email"]):
        errors["email"] = "Please enter a valid email address."
    if not errors:
        pw_err = validate_password(payload["password"])
        if pw_err:
            errors["password"] = pw_err

    try:
        grad_year = int(payload.get("graduation_year", 0))
        if grad_year < 2015 or grad_year > 2035:
            errors["graduation_year"] = "Graduation year must be between 2015 and 2035."
    except (TypeError, ValueError):
        errors["graduation_year"] = "Graduation year must be a valid year."
        grad_year = 0

    if errors:
        return None, {"message": "Validation failed.", "errors": errors}, 422

    email = payload["email"].strip().lower()
    existing = query_one("SELECT id FROM users WHERE email = %s", (email,))
    if existing:
        return None, {"message": "An account with this email already exists."}, 409

    preferred_domain_input = str(payload["preferred_domain"]).strip()
    domain_row = query_one(
        "SELECT id, name FROM job_domains WHERE slug = %s OR LOWER(name) = LOWER(%s) OR id = %s",
        (
            preferred_domain_input.lower().replace(" ", "-"),
            preferred_domain_input,
            int(preferred_domain_input) if preferred_domain_input.isdigit() else -1,
        ),
    )
    domain_id = domain_row["id"] if domain_row else None
    domain_label = domain_row["name"] if domain_row else preferred_domain_input

    user_id = execute(
        "INSERT INTO users (full_name, email, password_hash, role) VALUES (%s, %s, %s, 'fresher')",
        (payload["full_name"].strip(), email, hash_password(payload["password"])),
    )

    profile_data = {
        "phone": payload["phone"].strip(),
        "college_name": payload["college_name"].strip(),
        "degree": payload["degree"].strip(),
        "graduation_year": grad_year,
        "preferred_domain_label": domain_label,
    }
    completion = compute_fresher_profile_completion(profile_data, has_resume=False)

    execute(
        """
        INSERT INTO fresher_profiles
            (user_id, phone, college_name, degree, graduation_year, preferred_domain_id, preferred_domain_label, profile_completion)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
        """,
        (
            user_id,
            profile_data["phone"],
            profile_data["college_name"],
            profile_data["degree"],
            grad_year,
            domain_id,
            domain_label,
            completion,
        ),
    )

    execute(
        """
        INSERT INTO notifications (user_id, title, message, category, action_url)
        VALUES (%s, %s, %s, 'system', '/fresher/profile')
        """,
        (
            user_id,
            "Welcome to SmartHire!",
            f"Your fresher profile for {domain_label} is active. Complete your portfolio links and get ready to upload your resume in Phase 2.",
        ),
    )

    token, _ = create_access_token(user_id, "fresher", email)
    user_bundle = build_user_bundle(user_id)
    return {"token": token, "user": user_bundle}, None, 201


def register_hr(payload: dict[str, Any]) -> tuple[Optional[dict[str, Any]], Optional[dict[str, Any]], int]:
    """Validate and register an HR / Recruiter user + profile + welcome notification."""
    required = [
        "full_name",
        "email",
        "password",
        "company_name",
        "designation",
        "company_registration_details",
    ]
    errors = validate_required_fields(payload, required)
    if not errors and not validate_email(payload["email"]):
        errors["email"] = "Please enter a valid official email address."
    if not errors:
        pw_err = validate_password(payload["password"])
        if pw_err:
            errors["password"] = pw_err

    if errors:
        return None, {"message": "Validation failed.", "errors": errors}, 422

    email = payload["email"].strip().lower()
    existing = query_one("SELECT id FROM users WHERE email = %s", (email,))
    if existing:
        return None, {"message": "An account with this email already exists."}, 409

    user_id = execute(
        "INSERT INTO users (full_name, email, password_hash, role) VALUES (%s, %s, %s, 'hr')",
        (payload["full_name"].strip(), email, hash_password(payload["password"])),
    )

    execute(
        """
        INSERT INTO hr_profiles
            (user_id, company_name, designation, company_registration_details, verification_status)
        VALUES (%s, %s, %s, %s, 'pending')
        """,
        (
            user_id,
            payload["company_name"].strip(),
            payload["designation"].strip(),
            payload["company_registration_details"].strip(),
        ),
    )

    execute(
        """
        INSERT INTO notifications (user_id, title, message, category, action_url)
        VALUES (%s, %s, %s, 'system', '/hr/dashboard')
        """,
        (
            user_id,
            "Welcome to SmartHire Recruiter Workspace",
            f"Your HR account for {payload['company_name'].strip()} is active. Explore fresher domains and prepare job openings.",
        ),
    )

    token, _ = create_access_token(user_id, "hr", email)
    user_bundle = build_user_bundle(user_id)
    return {"token": token, "user": user_bundle}, None, 201


def authenticate_user(email: str, password: str) -> tuple[Optional[dict[str, Any]], Optional[str], int]:
    """Authenticate email & password and issue a JWT token."""
    normalized_email = (email or "").strip().lower()
    user = query_one(
        "SELECT id, email, password_hash, role, is_active FROM users WHERE email = %s",
        (normalized_email,),
    )
    if not user or not verify_password(password or "", user["password_hash"]):
        return None, "Invalid email or password.", 401
    if not user["is_active"]:
        return None, "Account is deactivated. Please contact support.", 403

    now_iso = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
    execute("UPDATE users SET last_login_at = %s WHERE id = %s", (now_iso, user["id"]))

    token, _ = create_access_token(user["id"], user["role"], user["email"])
    return {"token": token, "user": build_user_bundle(user["id"])}, None, 200


def revoke_session(jti: str, user_id: int, exp_timestamp: int) -> None:
    """Persist token revocation so logged-out tokens cannot be reused."""
    expires_str = datetime.fromtimestamp(exp_timestamp, tz=timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
    existing = query_one("SELECT id FROM revoked_tokens WHERE jti = %s", (jti,))
    if not existing:
        execute(
            "INSERT INTO revoked_tokens (jti, user_id, expires_at) VALUES (%s, %s, %s)",
            (jti, user_id, expires_str),
        )


def request_password_reset(email: str) -> dict[str, Any]:
    """Create a timed password reset token and trigger SMTP email (or dev preview)."""
    normalized_email = (email or "").strip().lower()
    user = query_one("SELECT id, full_name, email FROM users WHERE email = %s", (normalized_email,))
    result: dict[str, Any] = {
        "message": "If an account exists for that email, a password reset link has been generated."
    }
    if not user:
        return result

    raw_token = secrets.token_urlsafe(32)
    token_hash = hashlib.sha256(raw_token.encode("utf-8")).hexdigest()
    expires_at = (datetime.now(timezone.utc) + timedelta(minutes=30)).strftime("%Y-%m-%d %H:%M:%S")

    execute(
        "INSERT INTO password_reset_tokens (user_id, token_hash, expires_at) VALUES (%s, %s, %s)",
        (user["id"], token_hash, expires_at),
    )

    frontend_origin = current_app.config.get("FRONTEND_ORIGIN", "http://localhost:5173")
    reset_url = f"{frontend_origin}/forgot-password?token={raw_token}"
    email_status = send_email(
        to_email=user["email"],
        subject="SmartHire Password Reset Request",
        body_text=(
            f"Hello {user['full_name']},\n\n"
            f"Use the link below within 30 minutes to reset your SmartHire password:\n"
            f"{reset_url}\n\n"
            f"If you did not request this, you can safely ignore this message."
        ),
    )

    if current_app.config.get("FLASK_ENV") != "production" and not email_status.get("sent"):
        result["dev_reset_token"] = raw_token
        result["dev_notice"] = "SMTP is disabled in development; use dev_reset_token to test password reset."
    return result


def reset_password_with_token(raw_token: str, new_password: str) -> tuple[bool, str, int]:
    """Verify reset token and update user password."""
    pw_err = validate_password(new_password)
    if pw_err:
        return False, pw_err, 422

    token_hash = hashlib.sha256((raw_token or "").encode("utf-8")).hexdigest()
    row = query_one(
        """
        SELECT id, user_id, expires_at, used_at
        FROM password_reset_tokens
        WHERE token_hash = %s
        """,
        (token_hash,),
    )
    if not row or row["used_at"] is not None:
        return False, "Invalid or already used reset token.", 400

    expires_str = str(row["expires_at"])
    expires_dt = datetime.strptime(expires_str[:19], "%Y-%m-%d %H:%M:%S").replace(tzinfo=timezone.utc)
    if datetime.now(timezone.utc) > expires_dt:
        return False, "Reset token has expired. Please request a new one.", 400

    now_str = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
    execute(
        "UPDATE users SET password_hash = %s WHERE id = %s",
        (hash_password(new_password), row["user_id"]),
    )
    execute(
        "UPDATE password_reset_tokens SET used_at = %s WHERE id = %s",
        (now_str, row["id"]),
    )
    return True, "Password has been reset successfully. You may now log in.", 200
