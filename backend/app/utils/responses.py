"""Standardized JSON response helpers for all REST endpoints."""

from typing import Any, Optional
from flask import jsonify


def success_response(data: Any = None, message: str = "Success", status_code: int = 200):
    """Return a consistent success JSON envelope."""
    payload = {
        "success": True,
        "message": message,
        "data": data,
    }
    return jsonify(payload), status_code


def error_response(
    message: str = "An error occurred",
    status_code: int = 400,
    errors: Optional[dict[str, Any]] = None,
):
    """Return a consistent error JSON envelope."""
    payload: dict[str, Any] = {
        "success": False,
        "message": message,
    }
    if errors:
        payload["errors"] = errors
    return jsonify(payload), status_code
