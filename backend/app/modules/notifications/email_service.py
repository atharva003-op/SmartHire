"""SMTP email service with safe dev/mock mode when SMTP is disabled."""

import logging
import smtplib
from email.message import EmailMessage
from flask import current_app

logger = logging.getLogger(__name__)


def send_email(to_email: str, subject: str, body_text: str) -> dict[str, object]:
    """Send an email via configured SMTP server or log safely when disabled."""
    if not current_app.config.get("SMTP_ENABLED"):
        logger.info("[SMTP_DISABLED_PREVIEW] To=%s | Subject=%s", to_email, subject)
        return {"sent": False, "mode": "disabled_preview"}

    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = current_app.config["SMTP_FROM_EMAIL"]
    msg["To"] = to_email
    msg.set_content(body_text)

    host = current_app.config["SMTP_HOST"]
    port = current_app.config["SMTP_PORT"]
    use_tls = current_app.config.get("SMTP_USE_TLS", True)
    username = current_app.config.get("SMTP_USERNAME", "")
    password = current_app.config.get("SMTP_PASSWORD", "")

    with smtplib.SMTP(host, port, timeout=10) as server:
        if use_tls:
            server.starttls()
        if username and password:
            server.login(username, password)
        server.send_message(msg)

    return {"sent": True, "mode": "smtp"}
