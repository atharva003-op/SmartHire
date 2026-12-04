"""Database connection management supporting MySQL (primary) and SQLite (local dev/tests)."""

import sqlite3
from pathlib import Path
from typing import Any, Optional
from flask import current_app, g


def _adapt_sql(sql: str, engine: str) -> str:
    """Convert %s placeholders to ? when running against SQLite."""
    if engine == "sqlite":
        return sql.replace("%s", "?")
    return sql


def get_db():
    """Return a request-scoped database connection."""
    if "db_conn" not in g:
        engine = current_app.config["DB_ENGINE"]
        if engine == "mysql":
            try:
                import pymysql
                import pymysql.cursors
            except ImportError as exc:
                raise RuntimeError(
                    "PyMySQL is required when DB_ENGINE=mysql. Run: pip install -r requirements.txt"
                ) from exc

            g.db_conn = pymysql.connect(
                host=current_app.config["MYSQL_HOST"],
                port=current_app.config["MYSQL_PORT"],
                user=current_app.config["MYSQL_USER"],
                password=current_app.config["MYSQL_PASSWORD"],
                database=current_app.config["MYSQL_DATABASE"],
                charset="utf8mb4",
                cursorclass=pymysql.cursors.DictCursor,
                autocommit=False,
            )
        elif engine == "sqlite":
            db_path = current_app.config["SQLITE_DB_PATH"]
            conn = sqlite3.connect(db_path)
            conn.row_factory = sqlite3.Row
            conn.execute("PRAGMA foreign_keys = ON;")
            g.db_conn = conn
            if db_path == ":memory:" or not getattr(current_app, "_sqlite_initialized", False):
                _ensure_sqlite_schema(conn)
                if db_path != ":memory:":
                    current_app._sqlite_initialized = True
        else:
            raise ValueError(f"Unsupported DB_ENGINE: {engine}")
    return g.db_conn


def close_db(_error: Optional[BaseException] = None) -> None:
    """Close the request-scoped database connection."""
    conn = g.pop("db_conn", None)
    if conn is not None:
        conn.close()


def _ensure_sqlite_schema(conn: sqlite3.Connection) -> None:
    """Initialize SQLite dev schema and seed core domains/demo rows if empty."""
    project_root = Path(current_app.root_path).parent.parent
    schema_path = project_root / "database" / "sqlite_dev_schema.sql"
    conn.executescript(schema_path.read_text(encoding="utf-8"))

    existing_domains = conn.execute("SELECT COUNT(*) FROM job_domains").fetchone()[0]
    if existing_domains == 0:
        domains = [
            (1, "Web Development", "web-development", "Building responsive websites and full-featured web applications."),
            (2, "Frontend Development", "frontend-development", "Crafting modern user interfaces with HTML5, CSS3, JavaScript, and React."),
            (3, "Backend Development", "backend-development", "Designing scalable REST APIs, databases, and server-side architectures."),
            (4, "Full Stack Development", "full-stack-development", "End-to-end engineering across frontend interfaces and backend services."),
            (5, "Data Science", "data-science", "Statistical analysis, data visualization, and predictive modeling."),
            (6, "Artificial Intelligence", "artificial-intelligence", "LLM integration, NLP, computer vision, and intelligent automation."),
            (7, "Machine Learning", "machine-learning", "Training, evaluating, and deploying supervised and unsupervised ML models."),
            (8, "Cybersecurity", "cybersecurity", "Application security, vulnerability assessment, and network defense."),
            (9, "Cloud Computing", "cloud-computing", "Cloud infrastructure, containers, CI/CD, and distributed services."),
            (10, "Java Development", "java-development", "Enterprise backend services using Java, Spring Boot, and SQL."),
            (11, "Python Development", "python-development", "Backend APIs, automation, and AI pipelines built with Python."),
        ]
        conn.executemany(
            "INSERT INTO job_domains (id, name, slug, description) VALUES (?, ?, ?, ?)",
            domains,
        )

        companies = [
            (1, "NovaStack Labs (Demo)", "Cloud & SaaS", "Developer tools and cloud workflow automation startup hiring engineering freshers.", "Bengaluru, India", "50-200", 1, 1),
            (2, "Vertex AI Systems (Demo)", "Artificial Intelligence", "Applied AI company building document intelligence and enterprise copilots.", "Hyderabad, India", "200-500", 1, 1),
            (3, "FinPulse Technologies (Demo)", "FinTech", "Modern payments and digital banking infrastructure built for scale.", "Pune, India", "500+", 1, 1),
        ]
        conn.executemany(
            "INSERT INTO companies (id, name, industry, description, headquarters_location, company_size, is_verified, is_demo) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            companies,
        )

        jobs = [
            (1, 1, 2, "Junior Frontend Developer (Demo)", "Build responsive React interfaces, integrate REST APIs, and collaborate with product designers.", "Bengaluru, India", "hybrid", "B.Tech / B.E. / MCA / B.Sc CS (2024-2026)", "Fresher (0-1 years)", "60%+ aggregate, strong JavaScript & React fundamentals.", 500000.0, 800000.0, "2026-12-31", "open", 1),
            (2, 2, 11, "Associate Python & AI Developer (Demo)", "Develop Flask/FastAPI microservices and integrate LLM workflows with MySQL.", "Hyderabad, India", "remote", "B.Tech / M.Tech / MCA", "Fresher (0-1 years)", "Strong Python, SQL, and Git basics; AI project preferred.", 600000.0, 950000.0, "2026-12-31", "open", 1),
            (3, 3, 4, "Graduate Full Stack Engineer (Demo)", "Work across React frontend and Python/Java backend services for fintech products.", "Pune, India", "onsite", "B.E. / B.Tech in CS/IT", "Fresher (0-1 years)", "Solid DSA, SQL, and web application project experience.", 650000.0, 1000000.0, "2026-12-31", "open", 1),
        ]
        conn.executemany(
            "INSERT INTO job_openings (id, company_id, domain_id, title, description, location, work_mode, min_qualification, experience_requirement, eligibility_criteria, salary_min, salary_max, application_deadline, status, is_demo) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            jobs,
        )

        req_skills = [
            (1, "HTML5", "technical", "mandatory", 1.0),
            (1, "CSS3", "technical", "mandatory", 1.0),
            (1, "JavaScript", "language", "mandatory", 1.5),
            (1, "React.js", "framework", "mandatory", 1.5),
            (1, "Git", "tool", "mandatory", 1.0),
            (1, "REST APIs", "technical", "preferred", 1.0),
            (2, "Python", "language", "mandatory", 1.5),
            (2, "Flask", "framework", "preferred", 1.2),
            (2, "MySQL", "technical", "mandatory", 1.2),
            (2, "REST APIs", "technical", "mandatory", 1.2),
            (2, "Git", "tool", "mandatory", 1.0),
            (3, "JavaScript", "language", "mandatory", 1.3),
            (3, "React.js", "framework", "mandatory", 1.3),
            (3, "Python", "language", "mandatory", 1.3),
            (3, "MySQL", "technical", "mandatory", 1.2),
        ]
        conn.executemany(
            "INSERT INTO required_skills (job_opening_id, skill_name, skill_type, importance, weight) VALUES (?, ?, ?, ?, ?)",
            req_skills,
        )
        conn.commit()


def query_all(sql: str, params: tuple[Any, ...] = ()) -> list[dict[str, Any]]:
    """Execute a SELECT query and return a list of dictionaries."""
    conn = get_db()
    engine = current_app.config["DB_ENGINE"]
    adapted = _adapt_sql(sql, engine)
    cursor = conn.cursor()
    cursor.execute(adapted, params)
    rows = cursor.fetchall()
    return [dict(row) for row in rows]


def query_one(sql: str, params: tuple[Any, ...] = ()) -> Optional[dict[str, Any]]:
    """Execute a SELECT query and return one row dictionary or None."""
    conn = get_db()
    engine = current_app.config["DB_ENGINE"]
    adapted = _adapt_sql(sql, engine)
    cursor = conn.cursor()
    cursor.execute(adapted, params)
    row = cursor.fetchone()
    return dict(row) if row is not None else None


def execute(sql: str, params: tuple[Any, ...] = ()) -> int:
    """Execute an INSERT/UPDATE/DELETE statement and commit, returning lastrowid or rowcount."""
    conn = get_db()
    engine = current_app.config["DB_ENGINE"]
    adapted = _adapt_sql(sql, engine)
    cursor = conn.cursor()
    cursor.execute(adapted, params)
    conn.commit()
    return cursor.lastrowid if cursor.lastrowid else cursor.rowcount
