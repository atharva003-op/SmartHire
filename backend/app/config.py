
"""Application configuration loaded strictly from environment variables."""

import os
import secrets
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
PROJECT_ROOT = BASE_DIR.parent

load_dotenv(PROJECT_ROOT / ".env")


class Config:
    """Base configuration shared across environments."""

    FLASK_ENV = os.getenv("FLASK_ENV", "development")
    TESTING = False

    # Application security
    SECRET_KEY = os.getenv("APP_SECRET_KEY") or (
        secrets.token_hex(32) if FLASK_ENV != "production" else ""
    )
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY") or SECRET_KEY
    JWT_EXPIRES_HOURS = int(os.getenv("JWT_EXPIRES_HOURS", "24"))
    FRONTEND_ORIGIN = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")

    # Database config
    DB_ENGINE = os.getenv("DB_ENGINE", "mysql").lower()
    MYSQL_HOST = os.getenv("MYSQL_HOST", "127.0.0.1")
    MYSQL_PORT = int(os.getenv("MYSQL_PORT", "3306"))
    MYSQL_USER = os.getenv("MYSQL_USER", "smarthire_user")
    MYSQL_PASSWORD = os.getenv("MYSQL_PASSWORD", "")
    MYSQL_DATABASE = os.getenv("MYSQL_DATABASE", "smarthire_db")

    SQLITE_DB_PATH = os.getenv(
        "SQLITE_DB_PATH", str(BASE_DIR / "smarthire_dev.db")
    )

    # AI Integration
    AI_PROVIDER = os.getenv("AI_PROVIDER", "gemini")
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
    GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")

    # SMTP Email Integration
    SMTP_ENABLED = os.getenv("SMTP_ENABLED", "false").lower() == "true"
    SMTP_HOST = os.getenv("SMTP_HOST", "smtp.gmail.com")
    SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
    SMTP_USE_TLS = os.getenv("SMTP_USE_TLS", "true").lower() == "true"
    SMTP_USERNAME = os.getenv("SMTP_USERNAME", "")
    SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
    SMTP_FROM_EMAIL = os.getenv("SMTP_FROM_EMAIL", "noreply@smarthire.local")

    # Resume Upload Settings
    UPLOAD_FOLDER = os.getenv(
        "UPLOAD_FOLDER", str(BASE_DIR / "uploads" / "resumes")
    )
    MAX_RESUME_SIZE_MB = int(os.getenv("MAX_RESUME_SIZE_MB", "5"))

    # Cloudinary Storage (Phase 2)
    CLOUDINARY_CLOUD_NAME = os.getenv("CLOUDINARY_CLOUD_NAME", "")
    CLOUDINARY_API_KEY = os.getenv("CLOUDINARY_API_KEY", "")
    CLOUDINARY_API_SECRET = os.getenv("CLOUDINARY_API_SECRET", "")
    CLOUDINARY_FOLDER = os.getenv("CLOUDINARY_FOLDER", "smarthire/resumes")


class TestingConfig(Config):
    """Configuration for automated test suites."""

    TESTING = True
    FLASK_ENV = "testing"
    DB_ENGINE = "sqlite"
    SQLITE_DB_PATH = ":memory:"
    SECRET_KEY = "test-secret-key-not-for-prod"
    JWT_SECRET_KEY = "test-jwt-key-not-for-prod"
    SMTP_ENABLED = False
