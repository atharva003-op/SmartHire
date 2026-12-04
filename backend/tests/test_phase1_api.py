"""Automated API tests for SmartHire Phase 1 Foundation."""

import sys
import tempfile
import unittest
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app import create_app
from app.config import TestingConfig


class SmartHirePhase1Tests(unittest.TestCase):
    """Test authentication, RBAC, dashboards, password reset, and domain APIs."""

    def setUp(self):
        self._tmp_dir = tempfile.TemporaryDirectory()
        db_file = str(Path(self._tmp_dir.name) / "test_smarthire.db")

        class IsolatedTestConfig(TestingConfig):
            SQLITE_DB_PATH = db_file

        self.app = create_app(IsolatedTestConfig)
        self.client = self.app.test_client()

    def tearDown(self):
        self._tmp_dir.cleanup()

    def _signup_fresher(self, email="ananya@college.edu"):
        return self.client.post(
            "/api/auth/signup/fresher",
            json={
                "full_name": "Ananya Sharma",
                "email": email,
                "password": "Password123",
                "phone": "+91-9876543210",
                "college_name": "NIT Trichy",
                "degree": "B.Tech Computer Science",
                "graduation_year": 2026,
                "preferred_domain": "Frontend Development",
            },
        )

    def _signup_hr(self, email="rohan@novastack.io"):
        return self.client.post(
            "/api/auth/signup/hr",
            json={
                "full_name": "Rohan Mehta",
                "email": email,
                "password": "Password123",
                "company_name": "NovaStack Labs",
                "designation": "Talent Acquisition Lead",
                "company_registration_details": "CIN-U72900KA2021PTC123456",
            },
        )

    def test_health_and_domains(self):
        health = self.client.get("/api/health")
        self.assertEqual(health.status_code, 200)
        self.assertTrue(health.get_json()["success"])

        domains = self.client.get("/api/jobs/domains")
        self.assertEqual(domains.status_code, 200)
        domain_list = domains.get_json()["data"]["domains"]
        self.assertEqual(len(domain_list), 11)

    def test_fresher_signup_login_rbac_and_dashboard(self):
        res = self._signup_fresher()
        self.assertEqual(res.status_code, 201)
        payload = res.get_json()["data"]
        token = payload["token"]
        self.assertEqual(payload["user"]["role"], "fresher")
        self.assertEqual(payload["user"]["profile"]["preferred_domain"], "Frontend Development")

        headers = {"Authorization": f"Bearer {token}"}

        # Fresher can access Fresher dashboard
        dash = self.client.get("/api/fresher/dashboard", headers=headers)
        self.assertEqual(dash.status_code, 200)
        dash_data = dash.get_json()["data"]
        self.assertEqual(dash_data["profile_completion"], 60)
        self.assertFalse(dash_data["resume_status"]["uploaded"])
        self.assertGreaterEqual(len(dash_data["notifications"]), 1)

        # Fresher CANNOT access HR dashboard (RBAC)
        hr_attempt = self.client.get("/api/hr/dashboard", headers=headers)
        self.assertEqual(hr_attempt.status_code, 403)

        # Profile update increases completion
        upd = self.client.put(
            "/api/fresher/profile",
            headers=headers,
            json={
                "headline": "React & TypeScript Developer",
                "github_url": "https://github.com/ananya",
                "location": "Bengaluru",
            },
        )
        self.assertEqual(upd.status_code, 200)
        self.assertEqual(upd.get_json()["data"]["user"]["profile"]["profile_completion"], 75)

    def test_hr_signup_dashboard_and_domain_candidates(self):
        self._signup_fresher("fresher1@college.edu")
        res = self._signup_hr()
        self.assertEqual(res.status_code, 201)
        token = res.get_json()["data"]["token"]
        headers = {"Authorization": f"Bearer {token}"}

        # HR can access HR dashboard
        hr_dash = self.client.get("/api/hr/dashboard", headers=headers)
        self.assertEqual(hr_dash.status_code, 200)
        metrics = hr_dash.get_json()["data"]["metrics"]
        self.assertEqual(metrics["total_candidates"], 1)
        self.assertEqual(metrics["total_job_openings"], 3)

        # HR can browse candidates by domain
        dom_res = self.client.get("/api/hr/domains/frontend-development/candidates", headers=headers)
        self.assertEqual(dom_res.status_code, 200)
        self.assertEqual(len(dom_res.get_json()["data"]["candidates"]), 1)

        # HR CANNOT access Fresher dashboard
        fresher_attempt = self.client.get("/api/fresher/dashboard", headers=headers)
        self.assertEqual(fresher_attempt.status_code, 403)

    def test_logout_revokes_token_and_forgot_password_flow(self):
        res = self._signup_fresher("resetuser@college.edu")
        token = res.get_json()["data"]["token"]
        headers = {"Authorization": f"Bearer {token}"}

        # Logout revokes session
        logout_res = self.client.post("/api/auth/logout", headers=headers)
        self.assertEqual(logout_res.status_code, 200)

        me_after_logout = self.client.get("/api/auth/me", headers=headers)
        self.assertEqual(me_after_logout.status_code, 401)

        # Forgot password generates dev reset token in testing/dev
        fp_res = self.client.post(
            "/api/auth/forgot-password",
            json={"email": "resetuser@college.edu"},
        )
        self.assertEqual(fp_res.status_code, 200)
        reset_token = fp_res.get_json()["data"]["dev_reset_token"]
        self.assertTrue(reset_token)

        # Reset password with new password
        rp_res = self.client.post(
            "/api/auth/reset-password",
            json={"token": reset_token, "new_password": "NewPassword456"},
        )
        self.assertEqual(rp_res.status_code, 200)

        # Old password fails, new password succeeds
        old_login = self.client.post(
            "/api/auth/login",
            json={"email": "resetuser@college.edu", "password": "Password123"},
        )
        self.assertEqual(old_login.status_code, 401)

        new_login = self.client.post(
            "/api/auth/login",
            json={"email": "resetuser@college.edu", "password": "NewPassword456"},
        )
        self.assertEqual(new_login.status_code, 200)


if __name__ == "__main__":
    unittest.main()
