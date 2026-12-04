import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './modules/auth/AuthContext';
import { ProtectedRoute } from './modules/auth/ProtectedRoute';
import { ToastProvider } from './components/ui/ToastContext';
import { LandingPage } from './modules/landing/LandingPage';
import { LoginPage } from './modules/auth/LoginPage';
import { SignupPage } from './modules/auth/SignupPage';
import { ForgotPasswordPage } from './modules/auth/ForgotPasswordPage';
import { FresherDashboard } from './modules/fresher/FresherDashboard';
import { FresherProfilePage } from './modules/fresher/FresherProfilePage';
import { HRDashboard } from './modules/hr/HRDashboard';
import { HRDomainsPage } from './modules/hr/HRDomainsPage';
import { CompaniesPage } from './modules/companies/CompaniesPage';
import { JobsPage } from './modules/jobs/JobsPage';
import { NotificationsPage } from './modules/notifications/NotificationsPage';
import { ModuleRoadmapPage } from './components/ui/ModuleRoadmapPage';
import { resumeService } from './services/resumeService';
import { aiService } from './services/aiService';
import { interviewService } from './services/interviewService';

export function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />

            {/* Protected Fresher Routes */}
            <Route
              path="/fresher/dashboard"
              element={
                <ProtectedRoute allowedRoles={['fresher']}>
                  <FresherDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/fresher/profile"
              element={
                <ProtectedRoute allowedRoles={['fresher']}>
                  <FresherProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/fresher/companies"
              element={
                <ProtectedRoute allowedRoles={['fresher']}>
                  <CompaniesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/fresher/jobs"
              element={
                <ProtectedRoute allowedRoles={['fresher']}>
                  <JobsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/fresher/resume"
              element={
                <ProtectedRoute allowedRoles={['fresher']}>
                  <ModuleRoadmapPage
                    title="Resume Upload & Parsing"
                    subtitle="Upload PDF or DOCX resumes for evidence-based technical skill extraction."
                    phase="Phase 2 & Phase 3"
                    statusLoader={resumeService.getStatus}
                    features={[
                      'PDF & DOCX validation and secure file storage',
                      'Resume text extraction and structured section parsing',
                      'Evidence-backed extraction of languages, frameworks, projects, and certifications',
                    ]}
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/fresher/skill-analysis"
              element={
                <ProtectedRoute allowedRoles={['fresher']}>
                  <ModuleRoadmapPage
                    title="Skill Matching & Gap Analysis"
                    subtitle="Compare your resume evidence against job requirements with Green/Yellow/Red indicators."
                    phase="Phase 3"
                    statusLoader={aiService.getStatus}
                    features={[
                      'Green (Matched), Yellow (Partial), and Red (Missing) skill matrix',
                      'Individual skill confidence scores backed by resume evidence',
                      'Downloadable skill assessment & gap report',
                    ]}
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/fresher/assistant"
              element={
                <ProtectedRoute allowedRoles={['fresher']}>
                  <ModuleRoadmapPage
                    title="Fresher AI Skill Assistant"
                    subtitle="Interactive AI career coach powered by Gemini API with personalized roadmaps."
                    phase="Phase 4"
                    statusLoader={aiService.getStatus}
                    features={[
                      'Context-aware chat referencing your uploaded resume and target role',
                      'Project recommendations and curated learning roadmaps',
                      'Interview preparation Q&A tailored to missing skills',
                    ]}
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/fresher/notifications"
              element={
                <ProtectedRoute allowedRoles={['fresher']}>
                  <NotificationsPage />
                </ProtectedRoute>
              }
            />

            {/* Protected HR Routes */}
            <Route
              path="/hr/dashboard"
              element={
                <ProtectedRoute allowedRoles={['hr']}>
                  <HRDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/hr/domains"
              element={
                <ProtectedRoute allowedRoles={['hr']}>
                  <HRDomainsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/hr/candidates"
              element={
                <ProtectedRoute allowedRoles={['hr']}>
                  <ModuleRoadmapPage
                    title="Candidate Management & Feedback"
                    subtitle="Filter candidates, inspect AI skill-gap reports, shortlist, and send personalized feedback."
                    phase="Phase 5"
                    features={[
                      'Filter candidates by domain, skills, match %, graduation year, and status',
                      'Review AI skill-gap reports with human-in-the-loop hiring decisions',
                      'Send personalized feedback messages and SMTP email recommendations',
                    ]}
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/hr/ranking"
              element={
                <ProtectedRoute allowedRoles={['hr']}>
                  <ModuleRoadmapPage
                    title="AI Candidate Ranking Leaderboard"
                    subtitle="Transparent 0-100 candidate scoring without sensitive personal attributes."
                    phase="Phase 3"
                    statusLoader={aiService.getRankingStatus}
                    features={[
                      'Weighted score across technical skills, projects, education, internships, and certifications',
                      'Side-by-side candidate comparison',
                      'Advisory ranking supporting final HR decision-making',
                    ]}
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/hr/interviews"
              element={
                <ProtectedRoute allowedRoles={['hr']}>
                  <ModuleRoadmapPage
                    title="Online Interview Management"
                    subtitle="Schedule candidate interviews with Google Meet / Zoom links and track status."
                    phase="Phase 5"
                    statusLoader={interviewService.getStatus}
                    features={[
                      'Schedule date, time, interviewer details, and external meeting links',
                      'Track upcoming and completed interviews',
                      'Extensible interface for future embedded WebRTC video interviews',
                    ]}
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/hr/notifications"
              element={
                <ProtectedRoute allowedRoles={['hr']}>
                  <NotificationsPage />
                </ProtectedRoute>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
