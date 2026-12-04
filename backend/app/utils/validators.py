"""Input validation helpers for SmartHire APIs."""

import re
from typing import Any

EMAIL_REGEX = re.compile(r"^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$")


def validate_required_fields(payload: dict[str, Any], required: list[str]) -> dict[str, str]:
    """Return field-level error messages for missing or blank required values."""
    errors: dict[str, str] = {}
    for field in required:
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            errors[field] = f"{field.replace('_', ' ').capitalize()} is required."
    return errors


def validate_email(email: str) -> bool:
    """Check whether an email address is syntactically valid."""
    return bool(email and EMAIL_REGEX.match(email.strip()))


def validate_password(password: str) -> str | None:
    """Return an error string if the password does not meet minimum policy, else None."""
    if not password or len(password) < 8:
        return "Password must be at least 8 characters long."
    if not any(ch.isalpha() for ch in password) or not any(ch.isdigit() for ch in password):
        return "Password must contain at least one letter and one number."
    return None
