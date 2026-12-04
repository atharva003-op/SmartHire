-- ============================================================================
-- SmartHire: AI-Powered Fresher Recruitment & Skill Assessment Platform
-- Normalized MySQL 8.0+ Database Schema (17 Core Tables + Auth Security)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS smarthire_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE smarthire_db;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------------------------------------------------------
-- 1. users (Core authentication & role identity)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('fresher', 'hr') NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    last_login_at DATETIME NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_users_email (email),
    INDEX idx_users_role (role)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 5. job_domains (Created before profiles so fresher_profiles can reference it)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS job_domains (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    slug VARCHAR(120) NOT NULL,
    description TEXT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_job_domains_slug (slug),
    UNIQUE KEY uq_job_domains_name (name)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 2. fresher_profiles
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS fresher_profiles (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    phone VARCHAR(30) NOT NULL,
    college_name VARCHAR(200) NOT NULL,
    degree VARCHAR(120) NOT NULL,
    graduation_year SMALLINT UNSIGNED NOT NULL,
    preferred_domain_id INT UNSIGNED NULL,
    preferred_domain_label VARCHAR(120) NULL,
    headline VARCHAR(255) NULL,
    bio TEXT NULL,
    portfolio_url VARCHAR(500) NULL,
    github_url VARCHAR(500) NULL,
    linkedin_url VARCHAR(500) NULL,
    location VARCHAR(150) NULL,
    profile_completion TINYINT UNSIGNED NOT NULL DEFAULT 60,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_fresher_user (user_id),
    INDEX idx_fresher_domain (preferred_domain_id),
    INDEX idx_fresher_grad_year (graduation_year),
    CONSTRAINT fk_fresher_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_fresher_domain FOREIGN KEY (preferred_domain_id) REFERENCES job_domains(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 3. hr_profiles
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS hr_profiles (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    company_name VARCHAR(200) NOT NULL,
    designation VARCHAR(150) NOT NULL,
    company_registration_details VARCHAR(255) NOT NULL,
    verification_status ENUM('pending', 'verified', 'rejected') NOT NULL DEFAULT 'pending',
    work_phone VARCHAR(30) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_hr_user (user_id),
    INDEX idx_hr_company_name (company_name),
    CONSTRAINT fk_hr_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 4. companies
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS companies (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    hr_user_id BIGINT UNSIGNED NULL,
    name VARCHAR(200) NOT NULL,
    logo_url VARCHAR(500) NULL,
    industry VARCHAR(120) NOT NULL,
    description TEXT NOT NULL,
    website_url VARCHAR(500) NULL,
    headquarters_location VARCHAR(150) NOT NULL,
    company_size VARCHAR(60) NULL,
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    is_demo BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_companies_industry (industry),
    INDEX idx_companies_hr (hr_user_id),
    CONSTRAINT fk_companies_hr FOREIGN KEY (hr_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 6. job_openings
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS job_openings (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    company_id BIGINT UNSIGNED NOT NULL,
    domain_id INT UNSIGNED NOT NULL,
    posted_by_hr_id BIGINT UNSIGNED NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    location VARCHAR(150) NOT NULL,
    work_mode ENUM('onsite', 'remote', 'hybrid') NOT NULL DEFAULT 'hybrid',
    min_qualification VARCHAR(200) NOT NULL,
    experience_requirement VARCHAR(120) NOT NULL DEFAULT 'Fresher (0-1 years)',
    eligibility_criteria TEXT NULL,
    salary_min DECIMAL(12,2) NULL,
    salary_max DECIMAL(12,2) NULL,
    salary_currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    application_deadline DATE NULL,
    status ENUM('open', 'paused', 'closed') NOT NULL DEFAULT 'open',
    is_demo BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_jobs_company (company_id),
    INDEX idx_jobs_domain (domain_id),
    INDEX idx_jobs_status (status),
    CONSTRAINT fk_jobs_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
    CONSTRAINT fk_jobs_domain FOREIGN KEY (domain_id) REFERENCES job_domains(id) ON DELETE RESTRICT,
    CONSTRAINT fk_jobs_hr FOREIGN KEY (posted_by_hr_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 7. required_skills
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS required_skills (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    job_opening_id BIGINT UNSIGNED NOT NULL,
    skill_name VARCHAR(100) NOT NULL,
    skill_type ENUM('technical', 'soft', 'tool', 'language', 'framework') NOT NULL DEFAULT 'technical',
    importance ENUM('mandatory', 'preferred') NOT NULL DEFAULT 'mandatory',
    weight DECIMAL(5,2) NOT NULL DEFAULT 1.00,
    INDEX idx_req_skills_job (job_opening_id),
    INDEX idx_req_skills_name (skill_name),
    CONSTRAINT fk_req_skills_job FOREIGN KEY (job_opening_id) REFERENCES job_openings(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 8. candidate_skills
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS candidate_skills (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    fresher_user_id BIGINT UNSIGNED NOT NULL,
    skill_name VARCHAR(100) NOT NULL,
    skill_category ENUM('programming_language', 'framework_tool', 'technical', 'soft', 'certification') NOT NULL DEFAULT 'technical',
    proficiency_level ENUM('beginner', 'intermediate', 'advanced') NOT NULL DEFAULT 'intermediate',
    confidence_score DECIMAL(5,2) NULL,
    evidence_summary TEXT NULL,
    source ENUM('resume_ai', 'self_reported') NOT NULL DEFAULT 'resume_ai',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_cand_skills_user (fresher_user_id),
    INDEX idx_cand_skills_name (skill_name),
    CONSTRAINT fk_cand_skills_user FOREIGN KEY (fresher_user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 9. resumes
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS resumes (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    fresher_user_id BIGINT UNSIGNED NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    stored_filename VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_format ENUM('pdf', 'docx') NOT NULL,
    file_size_bytes INT UNSIGNED NOT NULL,
    extracted_text LONGTEXT NULL,
    extraction_status ENUM('uploaded', 'extracted', 'analyzed', 'failed') NOT NULL DEFAULT 'uploaded',
    is_primary BOOLEAN NOT NULL DEFAULT TRUE,
    uploaded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_resumes_user (fresher_user_id),
    CONSTRAINT fk_resumes_user FOREIGN KEY (fresher_user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 10. applications
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS applications (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    job_opening_id BIGINT UNSIGNED NOT NULL,
    fresher_user_id BIGINT UNSIGNED NOT NULL,
    resume_id BIGINT UNSIGNED NULL,
    status ENUM('applied', 'under_review', 'shortlisted', 'interview_scheduled', 'rejected', 'offered') NOT NULL DEFAULT 'applied',
    cover_note TEXT NULL,
    applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_application_job_fresher (job_opening_id, fresher_user_id),
    INDEX idx_apps_fresher (fresher_user_id),
    INDEX idx_apps_status (status),
    CONSTRAINT fk_apps_job FOREIGN KEY (job_opening_id) REFERENCES job_openings(id) ON DELETE CASCADE,
    CONSTRAINT fk_apps_fresher FOREIGN KEY (fresher_user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_apps_resume FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 11. resume_analysis (Dedicated AI analysis record per resume & job role)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS resume_analysis (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    resume_id BIGINT UNSIGNED NOT NULL,
    fresher_user_id BIGINT UNSIGNED NOT NULL,
    job_opening_id BIGINT UNSIGNED NULL,
    application_id BIGINT UNSIGNED NULL,
    ai_provider VARCHAR(60) NOT NULL,
    is_mock_mode BOOLEAN NOT NULL DEFAULT FALSE,
    extracted_languages_json JSON NULL,
    extracted_frameworks_json JSON NULL,
    extracted_tools_json JSON NULL,
    extracted_projects_json JSON NULL,
    extracted_education_json JSON NULL,
    extracted_certifications_json JSON NULL,
    extracted_soft_skills_json JSON NULL,
    evidence_notes_json JSON NULL,
    summary_text TEXT NULL,
    analyzed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_analysis_resume (resume_id),
    INDEX idx_analysis_app (application_id),
    INDEX idx_analysis_job (job_opening_id),
    CONSTRAINT fk_analysis_resume FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE,
    CONSTRAINT fk_analysis_fresher FOREIGN KEY (fresher_user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_analysis_job FOREIGN KEY (job_opening_id) REFERENCES job_openings(id) ON DELETE SET NULL,
    CONSTRAINT fk_analysis_app FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 12. skill_match_results (Separate skill-gap record per application & job role)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS skill_match_results (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    analysis_id BIGINT UNSIGNED NOT NULL,
    application_id BIGINT UNSIGNED NULL,
    job_opening_id BIGINT UNSIGNED NOT NULL,
    fresher_user_id BIGINT UNSIGNED NOT NULL,
    overall_match_percentage DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    matched_skills_json JSON NOT NULL,
    partial_skills_json JSON NOT NULL,
    missing_skills_json JSON NOT NULL,
    skill_scores_json JSON NOT NULL,
    recommendations_json JSON NOT NULL,
    skill_gap_report_text TEXT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_match_job (job_opening_id),
    INDEX idx_match_fresher (fresher_user_id),
    INDEX idx_match_app (application_id),
    CONSTRAINT fk_match_analysis FOREIGN KEY (analysis_id) REFERENCES resume_analysis(id) ON DELETE CASCADE,
    CONSTRAINT fk_match_app FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE,
    CONSTRAINT fk_match_job FOREIGN KEY (job_opening_id) REFERENCES job_openings(id) ON DELETE CASCADE,
    CONSTRAINT fk_match_fresher FOREIGN KEY (fresher_user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 13. candidate_rankings (Transparent 0-100 AI-assisted score per job opening)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS candidate_rankings (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    job_opening_id BIGINT UNSIGNED NOT NULL,
    application_id BIGINT UNSIGNED NOT NULL,
    fresher_user_id BIGINT UNSIGNED NOT NULL,
    total_score DECIMAL(5,2) NOT NULL,
    technical_skills_score DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    projects_score DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    education_score DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    internship_score DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    certifications_score DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    practical_experience_score DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    rank_position INT UNSIGNED NULL,
    scoring_breakdown_json JSON NULL,
    is_mock_mode BOOLEAN NOT NULL DEFAULT FALSE,
    computed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_ranking_app (application_id),
    INDEX idx_ranking_job_score (job_opening_id, total_score DESC),
    CONSTRAINT fk_rank_job FOREIGN KEY (job_opening_id) REFERENCES job_openings(id) ON DELETE CASCADE,
    CONSTRAINT fk_rank_app FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE,
    CONSTRAINT fk_rank_fresher FOREIGN KEY (fresher_user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 14. interviews
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS interviews (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    application_id BIGINT UNSIGNED NOT NULL,
    hr_user_id BIGINT UNSIGNED NOT NULL,
    fresher_user_id BIGINT UNSIGNED NOT NULL,
    scheduled_at DATETIME NOT NULL,
    duration_minutes SMALLINT UNSIGNED NOT NULL DEFAULT 45,
    interviewer_name VARCHAR(150) NOT NULL,
    interviewer_email VARCHAR(255) NULL,
    meeting_platform ENUM('google_meet', 'zoom', 'teams', 'custom') NOT NULL DEFAULT 'google_meet',
    meeting_link VARCHAR(500) NOT NULL,
    status ENUM('scheduled', 'completed', 'cancelled', 'rescheduled') NOT NULL DEFAULT 'scheduled',
    notes TEXT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_interviews_app (application_id),
    INDEX idx_interviews_hr (hr_user_id),
    INDEX idx_interviews_fresher (fresher_user_id),
    INDEX idx_interviews_date (scheduled_at),
    CONSTRAINT fk_int_app FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE,
    CONSTRAINT fk_int_hr FOREIGN KEY (hr_user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_int_fresher FOREIGN KEY (fresher_user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 15. hr_feedback
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS hr_feedback (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    application_id BIGINT UNSIGNED NULL,
    hr_user_id BIGINT UNSIGNED NOT NULL,
    fresher_user_id BIGINT UNSIGNED NOT NULL,
    skill_match_result_id BIGINT UNSIGNED NULL,
    message TEXT NOT NULL,
    recommended_skills_json JSON NULL,
    recommended_projects_json JSON NULL,
    sent_via_email BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_feedback_fresher (fresher_user_id),
    INDEX idx_feedback_hr (hr_user_id),
    CONSTRAINT fk_fb_app FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE SET NULL,
    CONSTRAINT fk_fb_hr FOREIGN KEY (hr_user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_fb_fresher FOREIGN KEY (fresher_user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_fb_match FOREIGN KEY (skill_match_result_id) REFERENCES skill_match_results(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 16. notifications
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS notifications (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    category ENUM('system', 'application', 'ai_analysis', 'interview', 'feedback') NOT NULL DEFAULT 'system',
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    action_url VARCHAR(255) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_notif_user_read (user_id, is_read),
    CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 17. chat_history (Fresher AI Skill Assistant conversations)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS chat_history (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    fresher_user_id BIGINT UNSIGNED NOT NULL,
    job_opening_id BIGINT UNSIGNED NULL,
    sender ENUM('user', 'assistant') NOT NULL,
    message TEXT NOT NULL,
    is_mock_mode BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_chat_user (fresher_user_id),
    CONSTRAINT fk_chat_user FOREIGN KEY (fresher_user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_chat_job FOREIGN KEY (job_opening_id) REFERENCES job_openings(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- Supporting Auth Tables: password_reset_tokens & revoked_tokens (sessions)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS password_reset_tokens (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    token_hash VARCHAR(128) NOT NULL,
    expires_at DATETIME NOT NULL,
    used_at DATETIME NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_reset_token_hash (token_hash),
    INDEX idx_reset_user (user_id),
    CONSTRAINT fk_reset_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS revoked_tokens (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    jti VARCHAR(64) NOT NULL,
    user_id BIGINT UNSIGNED NOT NULL,
    expires_at DATETIME NOT NULL,
    revoked_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_revoked_jti (jti),
    CONSTRAINT fk_revoked_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

SET FOREIGN_KEY_CHECKS = 1;
