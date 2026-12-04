-- ============================================================================
-- SmartHire Local SQLite Dev Schema (Mirrors MySQL schema for zero-setup testing)
-- Production deployments should always use MySQL with database/schema.sql.
-- ============================================================================

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('fresher', 'hr')),
    is_active INTEGER NOT NULL DEFAULT 1,
    email_verified INTEGER NOT NULL DEFAULT 0,
    last_login_at TEXT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS job_domains (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    slug TEXT NOT NULL UNIQUE,
    description TEXT NULL,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS fresher_profiles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL UNIQUE,
    phone TEXT NOT NULL,
    college_name TEXT NOT NULL,
    degree TEXT NOT NULL,
    graduation_year INTEGER NOT NULL,
    preferred_domain_id INTEGER NULL,
    preferred_domain_label TEXT NULL,
    headline TEXT NULL,
    bio TEXT NULL,
    portfolio_url TEXT NULL,
    github_url TEXT NULL,
    linkedin_url TEXT NULL,
    location TEXT NULL,
    profile_completion INTEGER NOT NULL DEFAULT 60,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (preferred_domain_id) REFERENCES job_domains(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS hr_profiles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL UNIQUE,
    company_name TEXT NOT NULL,
    designation TEXT NOT NULL,
    company_registration_details TEXT NOT NULL,
    verification_status TEXT NOT NULL DEFAULT 'pending',
    work_phone TEXT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS companies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    hr_user_id INTEGER NULL,
    name TEXT NOT NULL,
    logo_url TEXT NULL,
    industry TEXT NOT NULL,
    description TEXT NOT NULL,
    website_url TEXT NULL,
    headquarters_location TEXT NOT NULL,
    company_size TEXT NULL,
    is_verified INTEGER NOT NULL DEFAULT 0,
    is_demo INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (hr_user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS job_openings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL,
    domain_id INTEGER NOT NULL,
    posted_by_hr_id INTEGER NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    location TEXT NOT NULL,
    work_mode TEXT NOT NULL DEFAULT 'hybrid',
    min_qualification TEXT NOT NULL,
    experience_requirement TEXT NOT NULL DEFAULT 'Fresher (0-1 years)',
    eligibility_criteria TEXT NULL,
    salary_min REAL NULL,
    salary_max REAL NULL,
    salary_currency TEXT NOT NULL DEFAULT 'INR',
    application_deadline TEXT NULL,
    status TEXT NOT NULL DEFAULT 'open',
    is_demo INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
    FOREIGN KEY (domain_id) REFERENCES job_domains(id) ON DELETE RESTRICT,
    FOREIGN KEY (posted_by_hr_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS required_skills (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    job_opening_id INTEGER NOT NULL,
    skill_name TEXT NOT NULL,
    skill_type TEXT NOT NULL DEFAULT 'technical',
    importance TEXT NOT NULL DEFAULT 'mandatory',
    weight REAL NOT NULL DEFAULT 1.0,
    FOREIGN KEY (job_opening_id) REFERENCES job_openings(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS candidate_skills (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fresher_user_id INTEGER NOT NULL,
    skill_name TEXT NOT NULL,
    skill_category TEXT NOT NULL DEFAULT 'technical',
    proficiency_level TEXT NOT NULL DEFAULT 'intermediate',
    confidence_score REAL NULL,
    evidence_summary TEXT NULL,
    source TEXT NOT NULL DEFAULT 'resume_ai',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (fresher_user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS resumes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fresher_user_id INTEGER NOT NULL,
    original_filename TEXT NOT NULL,
    stored_filename TEXT NOT NULL,
    file_path TEXT NOT NULL,
    file_format TEXT NOT NULL,
    file_size_bytes INTEGER NOT NULL,
    extracted_text TEXT NULL,
    extraction_status TEXT NOT NULL DEFAULT 'uploaded',
    is_primary INTEGER NOT NULL DEFAULT 1,
    uploaded_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (fresher_user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    job_opening_id INTEGER NOT NULL,
    fresher_user_id INTEGER NOT NULL,
    resume_id INTEGER NULL,
    status TEXT NOT NULL DEFAULT 'applied',
    cover_note TEXT NULL,
    applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(job_opening_id, fresher_user_id),
    FOREIGN KEY (job_opening_id) REFERENCES job_openings(id) ON DELETE CASCADE,
    FOREIGN KEY (fresher_user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS resume_analysis (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    resume_id INTEGER NOT NULL,
    fresher_user_id INTEGER NOT NULL,
    job_opening_id INTEGER NULL,
    application_id INTEGER NULL,
    ai_provider TEXT NOT NULL,
    is_mock_mode INTEGER NOT NULL DEFAULT 0,
    extracted_languages_json TEXT NULL,
    extracted_frameworks_json TEXT NULL,
    extracted_tools_json TEXT NULL,
    extracted_projects_json TEXT NULL,
    extracted_education_json TEXT NULL,
    extracted_certifications_json TEXT NULL,
    extracted_soft_skills_json TEXT NULL,
    evidence_notes_json TEXT NULL,
    summary_text TEXT NULL,
    analyzed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE,
    FOREIGN KEY (fresher_user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (job_opening_id) REFERENCES job_openings(id) ON DELETE SET NULL,
    FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS skill_match_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    analysis_id INTEGER NOT NULL,
    application_id INTEGER NULL,
    job_opening_id INTEGER NOT NULL,
    fresher_user_id INTEGER NOT NULL,
    overall_match_percentage REAL NOT NULL DEFAULT 0.0,
    matched_skills_json TEXT NOT NULL,
    partial_skills_json TEXT NOT NULL,
    missing_skills_json TEXT NOT NULL,
    skill_scores_json TEXT NOT NULL,
    recommendations_json TEXT NOT NULL,
    skill_gap_report_text TEXT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (analysis_id) REFERENCES resume_analysis(id) ON DELETE CASCADE,
    FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE,
    FOREIGN KEY (job_opening_id) REFERENCES job_openings(id) ON DELETE CASCADE,
    FOREIGN KEY (fresher_user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS candidate_rankings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    job_opening_id INTEGER NOT NULL,
    application_id INTEGER NOT NULL UNIQUE,
    fresher_user_id INTEGER NOT NULL,
    total_score REAL NOT NULL,
    technical_skills_score REAL NOT NULL DEFAULT 0.0,
    projects_score REAL NOT NULL DEFAULT 0.0,
    education_score REAL NOT NULL DEFAULT 0.0,
    internship_score REAL NOT NULL DEFAULT 0.0,
    certifications_score REAL NOT NULL DEFAULT 0.0,
    practical_experience_score REAL NOT NULL DEFAULT 0.0,
    rank_position INTEGER NULL,
    scoring_breakdown_json TEXT NULL,
    is_mock_mode INTEGER NOT NULL DEFAULT 0,
    computed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (job_opening_id) REFERENCES job_openings(id) ON DELETE CASCADE,
    FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE,
    FOREIGN KEY (fresher_user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS interviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    application_id INTEGER NOT NULL,
    hr_user_id INTEGER NOT NULL,
    fresher_user_id INTEGER NOT NULL,
    scheduled_at TEXT NOT NULL,
    duration_minutes INTEGER NOT NULL DEFAULT 45,
    interviewer_name TEXT NOT NULL,
    interviewer_email TEXT NULL,
    meeting_platform TEXT NOT NULL DEFAULT 'google_meet',
    meeting_link TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'scheduled',
    notes TEXT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE,
    FOREIGN KEY (hr_user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (fresher_user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS hr_feedback (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    application_id INTEGER NULL,
    hr_user_id INTEGER NOT NULL,
    fresher_user_id INTEGER NOT NULL,
    skill_match_result_id INTEGER NULL,
    message TEXT NOT NULL,
    recommended_skills_json TEXT NULL,
    recommended_projects_json TEXT NULL,
    sent_via_email INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE SET NULL,
    FOREIGN KEY (hr_user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (fresher_user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (skill_match_result_id) REFERENCES skill_match_results(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'system',
    is_read INTEGER NOT NULL DEFAULT 0,
    action_url TEXT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS chat_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fresher_user_id INTEGER NOT NULL,
    job_opening_id INTEGER NULL,
    sender TEXT NOT NULL,
    message TEXT NOT NULL,
    is_mock_mode INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (fresher_user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (job_opening_id) REFERENCES job_openings(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS password_reset_tokens (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    token_hash TEXT NOT NULL UNIQUE,
    expires_at TEXT NOT NULL,
    used_at TEXT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS revoked_tokens (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    jti TEXT NOT NULL UNIQUE,
    user_id INTEGER NOT NULL,
    expires_at TEXT NOT NULL,
    revoked_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
