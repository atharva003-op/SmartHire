"""Fresher user & dashboard service logic."""

from typing import Any
from app.db import execute, query_all, query_one
from app.modules.auth.service import build_user_bundle, compute_fresher_profile_completion


def get_fresher_dashboard_data(user_id: int) -> dict[str, Any]:
    """Assemble live Phase 1 Fresher dashboard metrics and previews."""
    user = build_user_bundle(user_id)
    profile = user["profile"] if user else {}

    resume = query_one(
        """
        SELECT id, original_filename, file_format, extraction_status, uploaded_at
        FROM resumes
        WHERE fresher_user_id = %s AND is_primary = 1
        ORDER BY uploaded_at DESC
        LIMIT 1
        """,
        (user_id,),
    )

    preferred_domain_id = profile.get("preferred_domain_id") if profile else None

    recommended_companies = query_all(
        """
        SELECT
            c.id,
            c.name,
            c.industry,
            c.description,
            c.headquarters_location AS headquarters,
            c.company_size,
            c.is_verified,
            c.is_demo,
            CASE
                WHEN EXISTS (
                    SELECT 1
                    FROM job_openings j
                    WHERE j.company_id = c.id
                    AND j.domain_id = %s
                    AND j.status = 'open'
                )
                THEN 1
                ELSE 0
            END AS preferred_match
        FROM companies c
        ORDER BY preferred_match DESC, c.id ASC
        LIMIT 6
        """,
        (preferred_domain_id or 0,),
    )
    
    for comp in recommended_companies:
        comp["is_verified"] = bool(comp["is_verified"])
        comp["is_demo"] = bool(comp["is_demo"])


    available_jobs = query_all(
        """
        SELECT j.id, j.title, j.location, j.work_mode, j.experience_requirement,
            j.salary_min, j.salary_max, j.salary_currency, j.application_deadline,
            j.is_demo, c.name AS company_name, jd.name AS domain_name
        FROM job_openings j
        JOIN companies c ON c.id = j.company_id
        JOIN job_domains jd ON jd.id = j.domain_id
        WHERE j.status = 'open'
        ORDER BY j.created_at DESC
        LIMIT 6
        """
    )
    for job in available_jobs:
        job["is_demo"] = bool(job["is_demo"])


    for job in available_jobs:
        job["is_demo"] = bool(job["is_demo"])

    applications = query_all(
        """
        SELECT a.id, a.status, a.applied_at, j.title AS job_title, c.name AS company_name
        FROM applications a
        JOIN job_openings j ON j.id = a.job_opening_id
        JOIN companies c ON c.id = j.company_id
        WHERE a.fresher_user_id = %s
        ORDER BY a.applied_at DESC
        LIMIT 5
        """,
        (user_id,),
    )

    latest_match = query_one(
        """
        SELECT smr.overall_match_percentage, smr.created_at, j.title AS job_title, ra.is_mock_mode
        FROM skill_match_results smr
        JOIN job_openings j ON j.id = smr.job_opening_id
        JOIN resume_analysis ra ON ra.id = smr.analysis_id
        WHERE smr.fresher_user_id = %s
        ORDER BY smr.created_at DESC
        LIMIT 1
        """,
        (user_id,),
    )

    notifications = query_all(
        """
        SELECT id, title, message, category, is_read, action_url, created_at
        FROM notifications
        WHERE user_id = %s
        ORDER BY created_at DESC, id DESC
        LIMIT 5
        """,
        (user_id,),
    )
    for n in notifications:
        n["is_read"] = bool(n["is_read"])

    return {
        "user": user,
        "profile_completion": profile.get("profile_completion", 60) if profile else 0,
        "resume_status": {
            "uploaded": resume is not None,
            "resume": resume,
            "phase_note": "Resume upload & AI parsing activates in Phase 2/3." if not resume else None,
        },
        "recommended_companies": recommended_companies,
        "available_jobs": available_jobs,
        "application_summary": {
            "total": len(applications),
            "recent": applications,
        },
        "ai_skill_summary": {
            "has_analysis": latest_match is not None,
            "latest": latest_match,
        },
        "notifications": notifications,
    }


def update_fresher_profile(user_id: int, payload: dict[str, Any]) -> dict[str, Any]:
    """Update editable Fresher profile fields and recalculate completion percentage."""
    allowed_fields = [
        "phone",
        "college_name",
        "degree",
        "graduation_year",
        "headline",
        "bio",
        "portfolio_url",
        "github_url",
        "linkedin_url",
        "location",
    ]
    current = query_one("SELECT * FROM fresher_profiles WHERE user_id = %s", (user_id,))
    if not current:
        raise ValueError("Fresher profile not found.")

    updated_values = dict(current)
    for field in allowed_fields:
        if field in payload and payload[field] is not None:
            val = payload[field]
            updated_values[field] = val.strip() if isinstance(val, str) else val

    has_resume = query_one("SELECT id FROM resumes WHERE fresher_user_id = %s LIMIT 1", (user_id,)) is not None
    completion = compute_fresher_profile_completion(updated_values, has_resume=has_resume)

    execute(
        """
        UPDATE fresher_profiles
        SET phone = %s, college_name = %s, degree = %s, graduation_year = %s,
            headline = %s, bio = %s, portfolio_url = %s, github_url = %s,
            linkedin_url = %s, location = %s, profile_completion = %s
        WHERE user_id = %s
        """,
        (
            updated_values["phone"],
            updated_values["college_name"],
            updated_values["degree"],
            int(updated_values["graduation_year"]),
            updated_values.get("headline"),
            updated_values.get("bio"),
            updated_values.get("portfolio_url"),
            updated_values.get("github_url"),
            updated_values.get("linkedin_url"),
            updated_values.get("location"),
            completion,
            user_id,
        ),
    )

    return build_user_bundle(user_id)
