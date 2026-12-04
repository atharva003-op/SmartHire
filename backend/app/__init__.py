"""SmartHire Flask application factory."""

from flask import Flask, request
from app.config import Config
from app.db import close_db
from app.utils.responses import error_response, success_response


def create_app(config_object=Config) -> Flask:
    """Create and configure a modular SmartHire Flask application."""
    app = Flask(__name__)
    app.config.from_object(config_object)

    if app.config.get("FLASK_ENV") == "production" and not app.config.get("SECRET_KEY"):
        raise RuntimeError("APP_SECRET_KEY must be set in production.")

    # Clean CORS support for separate React SPA frontend
    @app.after_request
    def apply_cors_headers(response):
        origin = request.headers.get("Origin", "")
        allowed_origin = app.config.get("FRONTEND_ORIGIN", "http://localhost:5173")
        if origin and (origin == allowed_origin or app.config.get("FLASK_ENV") != "production"):
            response.headers["Access-Control-Allow-Origin"] = origin
        else:
            response.headers["Access-Control-Allow-Origin"] = allowed_origin
        response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
        response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, PATCH, DELETE, OPTIONS"
        response.headers["Access-Control-Allow-Credentials"] = "true"
        return response

    @app.before_request
    def handle_preflight():
        if request.method == "OPTIONS":
            return ("", 204)
        return None

    app.teardown_appcontext(close_db)

    # Register modular blueprints
    from app.modules.auth.routes import auth_bp
    from app.modules.users.routes import users_bp
    from app.modules.hr.routes import hr_bp
    from app.modules.jobs.routes import jobs_bp
    from app.modules.companies.routes import companies_bp
    from app.modules.notifications.routes import notifications_bp
    from app.modules.ai.routes import ai_bp
    from app.modules.resumes.routes import resumes_bp
    from app.modules.ranking.routes import ranking_bp
    from app.modules.interviews.routes import interviews_bp

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(users_bp, url_prefix="/api/fresher")
    app.register_blueprint(hr_bp, url_prefix="/api/hr")
    app.register_blueprint(jobs_bp, url_prefix="/api/jobs")
    app.register_blueprint(companies_bp, url_prefix="/api/companies")
    app.register_blueprint(notifications_bp, url_prefix="/api/notifications")
    app.register_blueprint(ai_bp, url_prefix="/api/ai")
    app.register_blueprint(resumes_bp, url_prefix="/api/resumes")
    app.register_blueprint(ranking_bp, url_prefix="/api/ranking")
    app.register_blueprint(interviews_bp, url_prefix="/api/interviews")

    @app.get("/api/health")
    def health():
        return success_response(
            {
                "service": "SmartHire API",
                "phase": "Phase 1 - Foundation",
                "db_engine": app.config["DB_ENGINE"],
            },
            "SmartHire backend is healthy.",
        )

    @app.errorhandler(404)
    def not_found(_err):
        return error_response("Requested API endpoint was not found.", 404)

    @app.errorhandler(405)
    def method_not_allowed(_err):
        return error_response("HTTP method not allowed for this endpoint.", 405)

    @app.errorhandler(500)
    def internal_error(_err):
        return error_response("An unexpected internal server error occurred.", 500)

    return app
