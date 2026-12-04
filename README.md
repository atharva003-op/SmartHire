<<<<<<< HEAD
# SmartHire — AI-Powered Fresher Recruitment & Skill Assessment Platform

SmartHire is a modular, full-stack SaaS platform connecting fresh graduates (**Freshers**) with **HR / Recruiters** using evidence-based resume parsing, transparent skill-gap analysis, explainable candidate ranking, and AI-guided career roadmaps.

> **Current Status: Phase 1 – Foundation (Complete & Verified)**  
> Includes complete project architecture, normalized 17-table MySQL schema, role-based authentication (Signup, Login, Logout, Forgot/Reset Password), SaaS Landing Page, Fresher Dashboard, HR Dashboard, and Domain Management.

---

## 1. Project Structure

```text
smarthire-platform/
├── .env.example                     # Environment variable template (never commit .env)
├── .gitignore
├── README.md
├── database/
│   ├── schema.sql                   # Normalized 17-table MySQL 8.0+ schema + auth security tables
│   ├── seed.sql                     # 11 engineering job domains + clearly labeled demo data
│   └── sqlite_dev_schema.sql        # SQLite mirror schema for zero-setup local dev & testing
├── backend/
│   ├── run.py                       # Flask entry point
│   ├── requirements.txt             # Python dependencies
│   ├── app/
│   │   ├── __init__.py              # Flask app factory, CORS, error handlers, blueprint registry
│   │   ├── config.py                # Env-driven configuration
│   │   ├── db/
│   │   │   └── connection.py        # Modular MySQL (PyMySQL) + SQLite dev abstraction
│   │   ├── utils/
│   │   │   ├── security.py          # PBKDF2-SHA256 hashing, HS256 JWT, revocation, RBAC decorators
│   │   │   ├── responses.py         # Standard JSON response envelopes
│   │   │   └── validators.py        # Input validation helpers
│   │   └── modules/
│   │       ├── auth/                # Signup (Fresher/HR), Login, Logout, Me, Forgot/Reset Password
│   │       ├── users/               # Fresher dashboard & profile completion APIs
│   │       ├── hr/                  # HR dashboard KPIs, analytics, domain candidate filtering
│   │       ├── companies/           # Company listings & details (Phase 1 preview + Phase 2)
│   │       ├── jobs/                # 11 job domains + job openings
│   │       ├── resumes/             # Phase 2/3 PDF & DOCX upload contract
│   │       ├── ai/                  # Gemini API provider + Mock/Demo fallback provider
│   │       ├── ranking/             # Phase 3 candidate ranking contract
│   │       ├── interviews/          # Phase 5 interview scheduling contract
│   │       └── notifications/       # In-app notifications & SMTP email service
│   └── tests/
│       └── test_phase1_api.py       # Automated API tests (Auth, RBAC, Dashboards, Reset Password)
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
        ├── App.jsx                  # Router & role-protected routes
        ├── styles/index.css         # Tailwind CSS + theme tokens
        ├── services/                # Separate API service modules (apiClient, authService, etc.)
        ├── components/ui/           # Reusable SaaS components (DashboardShell, Card, StatCard, Toast, etc.)
        └── modules/
            ├── landing/             # Modern SaaS landing page
            ├── auth/                # AuthContext, ProtectedRoute, Login, Signup, ForgotPassword
            ├── fresher/             # FresherDashboard, FresherProfilePage
            ├── hr/                  # HRDashboard, HRDomainsPage
            ├── companies/           # CompaniesPage
            ├── jobs/                # JobsPage
            └── notifications/       # NotificationsPage
```

---

## 2. Database Setup (MySQL)

1. Ensure **MySQL 8.0+** is installed and running.
2. Create the database user and import the schema + seed data:

```bash
mysql -u root -p -e "CREATE USER IF NOT EXISTS 'smarthire_user'@'localhost' IDENTIFIED BY 'YourStrongPassword123!'; GRANT ALL PRIVILEGES ON smarthire_db.* TO 'smarthire_user'@'localhost'; FLUSH PRIVILEGES;"
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

> **Quick Local Preview Option:** If MySQL is not installed yet on your machine, set `DB_ENGINE=sqlite` in `.env` to test the entire app locally using `database/sqlite_dev_schema.sql`. Switch back to `DB_ENGINE=mysql` anytime without changing application code.

---

## 3. Installation & Running Locally

### Step 1: Configure Environment Variables
```bash
cp .env.example .env
# Edit .env with your APP_SECRET_KEY, JWT_SECRET_KEY, MYSQL_* credentials, and optional GEMINI_API_KEY
```

### Step 2: Backend Setup (Python + Flask)
```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
python run.py
```
Backend runs at `http://127.0.0.1:5000` (health check: `GET /api/health`).

### Step 3: Frontend Setup (React + Vite + Tailwind CSS)
Requires **Node.js 18+** and **npm**:
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at `http://localhost:5173` and proxies `/api/*` requests to Flask (`http://127.0.0.1:5000`).

### Step 4: Run Automated Backend Tests
```bash
cd backend
python -m unittest discover -s tests -v
```

---

## 4. Extending to Phase 2 Without Breaking Phase 1

Because Phase 1 uses isolated Flask Blueprints, a decoupled `db/connection.py` layer, and separate frontend API service files:

1. **Company & Job Management (HR CRUD):** Add `POST /api/companies` and `POST /api/jobs` inside `backend/app/modules/companies/routes.py` and `jobs/routes.py` protected with `@role_required("hr")`. No changes needed to `auth` or `users`.
2. **Resume Upload (PDF & DOCX):** Implement `POST /api/resumes/upload` in `backend/app/modules/resumes/routes.py` using `pypdf` and `python-docx`, persisting metadata in the existing `resumes` table and updating `fresher_profiles.profile_completion`.
3. **Job Applications:** Add `applications/routes.py` writing to the existing `applications` table (which already enforces `UNIQUE(job_opening_id, fresher_user_id)`).
4. **Frontend Integration:** Replace `ModuleRoadmapPage` routes in `frontend/src/App.jsx` with full feature pages under `src/modules/companies/`, `src/modules/jobs/`, and `src/modules/resume/` while reusing `DashboardShell`, `ToastContext`, and `apiClient.js`.
=======
# SmartHire
AI-Powered Recruitment Platform
>>>>>>> 0326c922d5065b8a9e6e7f735ea5f78eb3a8f13e
