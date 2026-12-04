"""Notification REST endpoints."""

from flask import Blueprint, g
from app.db import execute, query_all, query_one
from app.utils.responses import error_response, success_response
from app.utils.security import auth_required

notifications_bp = Blueprint("notifications", __name__)


@notifications_bp.get("")
@auth_required
def list_notifications():
    """Return notifications for the authenticated user."""
    items = query_all(
        """
        SELECT id, title, message, category, is_read, action_url, created_at
        FROM notifications
        WHERE user_id = %s
        ORDER BY created_at DESC, id DESC
        LIMIT 30
        """,
        (g.current_user["id"],),
    )
    unread_count = sum(1 for item in items if not item["is_read"])
    return success_response(
        {"notifications": items, "unread_count": unread_count},
        "Notifications loaded.",
    )


@notifications_bp.patch("/<int:notification_id>/read")
@auth_required
def mark_notification_read(notification_id: int):
    """Mark a single notification belonging to the current user as read."""
    notif = query_one(
        "SELECT id FROM notifications WHERE id = %s AND user_id = %s",
        (notification_id, g.current_user["id"]),
    )
    if not notif:
        return error_response("Notification not found.", 404)

    execute(
        "UPDATE notifications SET is_read = 1 WHERE id = %s AND user_id = %s",
        (notification_id, g.current_user["id"]),
    )
    return success_response({"id": notification_id, "is_read": True}, "Notification marked as read.")
