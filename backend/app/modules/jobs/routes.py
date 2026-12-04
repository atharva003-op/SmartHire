"""Job domains & openings blueprint (Phase 1 domains + Phase 2 contract)."""

from flask import Blueprint, request
from app.db import query_all, query_one
from app.utils.responses import error_response, success_response
from app.utils.security import auth_required

jobs_bp = Blueprint("jobs", __name__)


@jobs_bp.get("/domains")
def list_domains():
    """List all active job domains (public for signup dropdowns)."""
    domains = query_all(
        "SELECT id, name, slug, description FROM job_domains WHERE is_active = 1 ORDER BY id ASC"
    )
    return success_response({"domains": domains}, "Job domains loaded.")


@jobs_bp.get("")
@auth_required
def list_jobs():
    """List open job openings with optional domain filter."""
    domain_slug = request.args.get("domain")
    sql = """
        SELECT j.id, j.title, j.description, j.location, j.work_mode,
               j.min_qualification, j.experience_requirement, j.eligibility_criteria,
               j.salary_min, j.salary_max, j.salary_currency, j.application_deadline,
               j.status, j.is_demo, c.id AS company_id, c.name AS company_name,
               jd.id AS domain_id, jd.name AS domain_name, jd.slug AS domain_slug
        FROM job_openings j
        JOIN companies c ON c.id = j.company_id
        JOIN job_domains jd ON jd.id = j.domain_id
        WHERE j.status = 'open'
    """
    params: list[str] = []
    if domain_slug:
        sql += " AND jd.slug = %s"
        params.append(domain_slug)
    sql += " ORDER BY j.created_at DESC"

    jobs = query_all(sql, tuple(params))
    for job in jobs:
        job["is_demo"] = bool(job["is_demo"])
        job["required_skills"] = query_all(
            "SELECT skill_name, skill_type, importance FROM required_skills WHERE job_opening_id = %s",
            (job["id"],),
        )
    return success_response({"jobs": jobs}, "Job openings loaded.")


@jobs_bp.get("/<int:job_id>")
@auth_required
def get_job_detail(job_id: int):
    """Fetch full details and required skills for a single job opening."""
    job = query_one(
        """
        SELECT j.*, c.name AS company_name, c.industry, c.description AS company_description,
               jd.name AS domain_name, jd.slug AS domain_slug
        FROM job_openings j
        JOIN companies c ON c.id = j.company_id
        JOIN job_domains jd ON jd.id = j.domain_id
        WHERE j.id = %s
        """,
        (job_id,),
    )
    if not job:
        return error_response("Job opening not found.", 404)

    job["is_demo"] = bool(job["is_demo"])
    job["required_skills"] = query_all(
        "SELECT id, skill_name, skill_type, importance, weight FROM required_skills WHERE job_opening_id = %s",
        (job_id,),
    )
    return success_response({"job": job}, "Job opening loaded.")
