"""HR dashboard and domain analytics service."""

from typing import Any
from app.db import query_all, query_one
from app.modules.auth.service import build_user_bundle


def _scalar_count(sql: str, params: tuple[Any, ...] = ()) -> int:
    row = query_one(sql, params)
    if not row:
        return 0
    return int(next(iter(row.values())) or 0)


def get_hr_dashboard_data(user_id: int) -> dict[str, Any]:
    """Assemble live Phase 1 HR dashboard metrics and domain distribution."""
    user = build_user_bundle(user_id)

    total_candidates = _scalar_count("SELECT COUNT(*) AS cnt FROM users WHERE role = 'fresher'")
    total_job_openings = _scalar_count("SELECT COUNT(*) AS cnt FROM job_openings WHERE status = 'open'")
    total_applications = _scalar_count("SELECT COUNT(*) AS cnt FROM applications")
    shortlisted_candidates = _scalar_count(
        "SELECT COUNT(*) AS cnt FROM applications WHERE status = 'shortlisted'"
    )
    interviews_scheduled = _scalar_count(
        "SELECT COUNT(*) AS cnt FROM interviews WHERE status = 'scheduled'"
    )

    domain_analytics = query_all(
        """
        SELECT jd.id, jd.name, jd.slug,
               COUNT(fp.id) AS candidate_count
        FROM job_domains jd
        LEFT JOIN fresher_profiles fp ON fp.preferred_domain_id = jd.id
        GROUP BY jd.id, jd.name, jd.slug
        ORDER BY candidate_count DESC, jd.id ASC
        """
    )

    recent_applications = query_all(
        """
        SELECT a.id, a.status, a.applied_at,
               u.full_name AS candidate_name, u.email AS candidate_email,
               j.title AS job_title, c.name AS company_name
        FROM applications a
        JOIN users u ON u.id = a.fresher_user_id
        JOIN job_openings j ON j.id = a.job_opening_id
        JOIN companies c ON c.id = j.company_id
        ORDER BY a.applied_at DESC
        LIMIT 8
        """
    )

    recent_candidates = query_all(
        """
        SELECT u.id, u.full_name, u.email, fp.college_name, fp.degree,
               fp.graduation_year, COALESCE(jd.name, fp.preferred_domain_label) AS preferred_domain,
               fp.profile_completion, u.created_at
        FROM users u
        JOIN fresher_profiles fp ON fp.user_id = u.id
        LEFT JOIN job_domains jd ON jd.id = fp.preferred_domain_id
        WHERE u.role = 'fresher'
        ORDER BY u.created_at DESC
        LIMIT 8
        """
    )

    return {
        "user": user,
        "metrics": {
            "total_candidates": total_candidates,
            "total_job_openings": total_job_openings,
            "total_applications": total_applications,
            "shortlisted_candidates": shortlisted_candidates,
            "interviews_scheduled": interviews_scheduled,
        },
        "domain_analytics": domain_analytics,
        "recent_applications": recent_applications,
        "recent_candidates": recent_candidates,
    }


def get_candidates_by_domain(slug: str) -> dict[str, Any] | None:
    """List registered fresher candidates filtered by job domain slug."""
    domain = query_one("SELECT id, name, slug, description FROM job_domains WHERE slug = %s", (slug,))
    if not domain:
        return None

    candidates = query_all(
        """
        SELECT u.id, u.full_name, u.email, fp.phone, fp.college_name, fp.degree,
               fp.graduation_year, fp.profile_completion, u.created_at
        FROM users u
        JOIN fresher_profiles fp ON fp.user_id = u.id
        WHERE u.role = 'fresher' AND fp.preferred_domain_id = %s
        ORDER BY u.created_at DESC
        """,
        (domain["id"],),
    )
    return {"domain": domain, "candidates": candidates}
