"""Companies blueprint (Phase 1 preview + Phase 2 expansion)."""

from flask import Blueprint
from app.db import query_all, query_one
from app.utils.responses import error_response, success_response
from app.utils.security import auth_required

companies_bp = Blueprint("companies", __name__)


@companies_bp.get("")
@auth_required
def list_companies():
    """List companies with open role counts."""
    companies = query_all(
        """
        SELECT c.id, c.name, c.logo_url, c.industry, c.description,
               c.headquarters_location, c.company_size, c.is_verified, c.is_demo,
               COUNT(j.id) AS open_roles_count
        FROM companies c
        LEFT JOIN job_openings j ON j.company_id = c.id AND j.status = 'open'
        GROUP BY c.id, c.name, c.logo_url, c.industry, c.description,
                 c.headquarters_location, c.company_size, c.is_verified, c.is_demo
        ORDER BY c.id ASC
        """
    )
    for comp in companies:
        comp["is_verified"] = bool(comp["is_verified"])
        comp["is_demo"] = bool(comp["is_demo"])
    return success_response({"companies": companies}, "Companies loaded.")


@companies_bp.get("/<int:company_id>")
@auth_required
def get_company_detail(company_id: int):
    """Fetch company overview and its open positions."""
    company = query_one("SELECT * FROM companies WHERE id = %s", (company_id,))
    if not company:
        return error_response("Company not found.", 404)

    company["is_verified"] = bool(company["is_verified"])
    company["is_demo"] = bool(company["is_demo"])
    openings = query_all(
        """
        SELECT j.id, j.title, j.location, j.work_mode, j.min_qualification,
               j.experience_requirement, j.salary_min, j.salary_max,
               j.application_deadline, jd.name AS domain_name
        FROM job_openings j
        JOIN job_domains jd ON jd.id = j.domain_id
        WHERE j.company_id = %s AND j.status = 'open'
        """,
        (company_id,),
    )
    return success_response({"company": company, "openings": openings}, "Company detail loaded.")
