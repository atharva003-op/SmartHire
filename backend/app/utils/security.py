"""Password hashing, HS256 JWT tokens, session revocation, and RBAC decorators."""

import base64
import hashlib
import hmac
import json
import uuid
from datetime import datetime, timedelta, timezone
from functools import wraps
from typing import Any, Callable, Optional

from flask import current_app, g, request
from werkzeug.security import check_password_hash, generate_password_hash

from app.db import query_one
from app.utils.responses import error_response


def hash_password(password: str) -> str:
    """Hash a plaintext password using PBKDF2-SHA256."""
    return generate_password_hash(password, method="pbkdf2:sha256", salt_length=16)


def verify_password(password: str, password_hash: str) -> bool:
    """Verify a plaintext password against its stored hash."""
    return check_password_hash(password_hash, password)


def _b64url_encode(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode("ascii")


def _b64url_decode(data: str) -> bytes:
    padding = "=" * (-len(data) % 4)
    return base64.urlsafe_b64decode(data + padding)


def create_access_token(user_id: int, role: str, email: str) -> tuple[str, dict[str, Any]]:
    """Create a signed HS256 JWT token and return (token_str, claims)."""
    now = datetime.now(timezone.utc)
    expires_hours = current_app.config.get("JWT_EXPIRES_HOURS", 24)
    exp = now + timedelta(hours=expires_hours)
    jti = uuid.uuid4().hex

    header = {"alg": "HS256", "typ": "JWT"}
    payload = {
        "sub": str(user_id),
        "role": role,
        "email": email,
        "jti": jti,
        "iat": int(now.timestamp()),
        "exp": int(exp.timestamp()),
    }

    secret = current_app.config["JWT_SECRET_KEY"].encode("utf-8")
    header_b64 = _b64url_encode(json.dumps(header, separators=(",", ":")).encode("utf-8"))
    payload_b64 = _b64url_encode(json.dumps(payload, separators=(",", ":")).encode("utf-8"))
    signing_input = f"{header_b64}.{payload_b64}".encode("ascii")
    signature = hmac.new(secret, signing_input, hashlib.sha256).digest()
    token = f"{header_b64}.{payload_b64}.{_b64url_encode(signature)}"
    return token, payload


def decode_access_token(token: str) -> Optional[dict[str, Any]]:
    """Verify HS256 JWT signature and expiration. Returns claims or None."""
    try:
        parts = token.split(".")
        if len(parts) != 3:
            return None
        header_b64, payload_b64, sig_b64 = parts
        signing_input = f"{header_b64}.{payload_b64}".encode("ascii")
        secret = current_app.config["JWT_SECRET_KEY"].encode("utf-8")
        expected_sig = hmac.new(secret, signing_input, hashlib.sha256).digest()
        provided_sig = _b64url_decode(sig_b64)
        if not hmac.compare_digest(expected_sig, provided_sig):
            return None

        payload = json.loads(_b64url_decode(payload_b64).decode("utf-8"))
        now_ts = int(datetime.now(timezone.utc).timestamp())
        if payload.get("exp", 0) < now_ts:
            return None
        return payload
    except Exception:
        return None


def _extract_bearer_token() -> Optional[str]:
    auth_header = request.headers.get("Authorization", "")
    if auth_header.startswith("Bearer "):
        return auth_header[7:].strip()
    return None


def auth_required(fn: Callable) -> Callable:
    """Ensure the request carries a valid, non-revoked JWT token."""

    @wraps(fn)
    def wrapper(*args, **kwargs):
        token = _extract_bearer_token()
        if not token:
            return error_response("Authentication required.", 401)

        claims = decode_access_token(token)
        if not claims:
            return error_response("Invalid or expired session token.", 401)

        revoked = query_one(
            "SELECT id FROM revoked_tokens WHERE jti = %s",
            (claims["jti"],),
        )
        if revoked:
            return error_response("Session has been logged out.", 401)

        user = query_one(
            "SELECT id, full_name, email, role, is_active FROM users WHERE id = %s",
            (int(claims["sub"]),),
        )
        if not user or not user["is_active"]:
            return error_response("User account is unavailable.", 401)

        g.current_user = user
        g.token_claims = claims
        return fn(*args, **kwargs)

    return wrapper


def role_required(*allowed_roles: str) -> Callable:
    """Restrict access to authenticated users with one of the allowed roles."""

    def decorator(fn: Callable) -> Callable:
        @wraps(fn)
        @auth_required
        def wrapper(*args, **kwargs):
            if g.current_user["role"] not in allowed_roles:
                return error_response(
                    "You do not have permission to access this resource.", 403
                )
            return fn(*args, **kwargs)

        return wrapper

    return decorator
