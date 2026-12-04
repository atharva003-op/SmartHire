import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Briefcase,
  Building2,
  FileText,
  MapPin,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { DashboardShell } from '../../components/ui/DashboardShell';
import { FRESHER_NAV_ITEMS } from '../../components/ui/navConfig';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { StatCard } from '../../components/ui/StatCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { dashboardService } from '../../services/dashboardService';
import { notificationService } from '../../services/notificationService';
import { useToast } from '../../components/ui/ToastContext';

export function FresherDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { addToast } = useToast();

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const res = await dashboardService.getFresherDashboard();
      setData(res);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await notificationService.markRead(id);
      setData((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => (n.id === id ? { ...n, is_read: true } : n)),
      }));
    } catch {
      addToast('Unable to mark notification as read.', 'error');
    }
  };

  const profile = data?.user?.profile;

  return (
    <DashboardShell
      navItems={FRESHER_NAV_ITEMS}
      title="Fresher Dashboard"
      subtitle={
        profile
          ? `${profile.degree} • ${profile.college_name} • Class of ${profile.graduation_year}`
          : 'Your career readiness workspace'
      }
    >
      {loading ? (
        <LoadingSpinner label="Loading your fresher dashboard..." />
      ) : error ? (
        <Card className="p-6 text-sm text-red-400">{error}</Card>
      ) : (
        <div className="space-y-6">
          {/* Welcome Banner */}
          <Card className="p-6 bg-gradient-to-r from-navy-800 via-navy-800 to-purple-950/50 text-white border-purple-500/20">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <Badge variant="cyan" className="mb-2">
                  Target Domain: {profile?.preferred_domain || 'Not set'}
                </Badge>
                <h2 className="text-xl sm:text-2xl font-bold">
                  Welcome back, {data.user.full_name}
                </h2>
                <p className="mt-1 text-sm text-slate-300">
                  Complete your profile details and explore openings matched to your preferred domain.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Link to="/fresher/profile">
                  <Button variant="secondary" size="sm">
                    Complete Profile
                  </Button>
                </Link>
                <Link to="/fresher/resume">
                  <Button size="sm">
                    <FileText className="w-4 h-4" />
                    Resume Status
                  </Button>
                </Link>
              </div>
            </div>
          </Card>

          {/* Key Metric Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Profile Completion
              </p>
              <ProgressBar value={data.profile_completion} label="Overall Readiness" />
              <Link
                to="/fresher/profile"
                className="inline-block mt-3 text-xs font-medium text-cyan-500 hover:text-cyan-400"
              >
                Update portfolio links →
              </Link>
            </Card>

            <StatCard
              title="Resume Status"
              value={data.resume_status.uploaded ? 'Uploaded' : 'Not Uploaded'}
              subtitle={
                data.resume_status.uploaded
                  ? data.resume_status.resume.original_filename
                  : 'PDF/DOCX upload unlocks in Phase 2'
              }
              icon={FileText}
              accent={data.resume_status.uploaded ? 'green' : 'amber'}
            />

            <StatCard
              title="Applications"
              value={data.application_summary.total}
              subtitle={
                data.application_summary.total === 0
                  ? 'No active applications yet'
                  : 'Tracked across open roles'
              }
              icon={Briefcase}
              accent="purple"
            />

            <StatCard
              title="AI Skill Assessment"
              value={
                data.ai_skill_summary.has_analysis
                  ? `${Math.round(data.ai_skill_summary.latest.overall_match_percentage)}%`
                  : 'Pending'
              }
              subtitle={
                data.ai_skill_summary.has_analysis
                  ? data.ai_skill_summary.latest.job_title
                  : 'Upload resume in Phase 2/3'
              }
              icon={Sparkles}
              accent="cyan"
            />
          </div>

          {/* Main 2-Column Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Recommended Companies + Available Jobs */}
            <div className="lg:col-span-2 space-y-6">
              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-base">Recommended Companies</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Organizations hiring in {profile?.preferred_domain || 'tech domains'}
                    </p>
                  </div>
                  <Link
                    to="/fresher/companies"
                    className="text-xs font-medium text-cyan-500 hover:text-cyan-400"
                  >
                    View all →
                  </Link>
                </div>

                {data.recommended_companies.length === 0 ? (
                  <EmptyState
                    icon={Building2}
                    title="No companies listed yet"
                    description="Verified company profiles will appear here as HR teams onboard."
                  />
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {data.recommended_companies.map((company) => (
                      <div
                        key={company.id}
                        className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-navy-900/60"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="font-semibold text-sm">{company.name}</h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {company.industry}
                            </p>
                          </div>
                          {company.is_demo && <Badge variant="warning">Demo Seed</Badge>}
                        </div>
                        <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                          {company.description}
                        </p>
                        <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                          <MapPin className="w-3.5 h-3.5" />
                          {company.headquarters_location}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-base">Available Job Opportunities</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Fresher-friendly openings prioritized for your domain
                    </p>
                  </div>
                  <Link
                    to="/fresher/jobs"
                    className="text-xs font-medium text-cyan-500 hover:text-cyan-400"
                  >
                    Explore jobs →
                  </Link>
                </div>

                {data.available_jobs.length === 0 ? (
                  <EmptyState
                    icon={Briefcase}
                    title="No job openings available"
                    description="Check back soon as companies publish fresher positions."
                  />
                ) : (
                  <div className="space-y-3">
                    {data.available_jobs.map((job) => (
                      <div
                        key={job.id}
                        className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-semibold text-sm">{job.title}</h4>
                            {job.is_demo && <Badge variant="warning">Demo Seed</Badge>}
                            <Badge variant="purple">{job.domain_name}</Badge>
                          </div>
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {job.company_name} • {job.location} • {job.work_mode}
                          </p>
                        </div>
                        <Link to="/fresher/jobs">
                          <Button variant="secondary" size="sm">
                            View Details
                          </Button>
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>

            {/* Right Column: Application Status + Notifications */}
            <div className="space-y-6">
              <Card className="p-6">
                <h3 className="font-semibold text-base mb-3">Application Status</h3>
                {data.application_summary.recent.length === 0 ? (
                  <EmptyState
                    icon={UserCheck}
                    title="No applications submitted"
                    description="Once Phase 2 job application & resume upload is enabled, your application statuses will appear here."
                  />
                ) : (
                  <div className="space-y-3">
                    {data.application_summary.recent.map((app) => (
                      <div
                        key={app.id}
                        className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-between"
                      >
                        <div>
                          <p className="text-sm font-medium">{app.job_title}</p>
                          <p className="text-xs text-slate-500">{app.company_name}</p>
                        </div>
                        <Badge variant="cyan">{app.status}</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-base">Notifications</h3>
                  <Link
                    to="/fresher/notifications"
                    className="text-xs text-cyan-500 hover:text-cyan-400"
                  >
                    See all
                  </Link>
                </div>

                {data.notifications.length === 0 ? (
                  <EmptyState
                    icon={Bell}
                    title="You're all caught up"
                    description="Alerts about resume analyses, HR feedback, and interviews appear here."
                  />
                ) : (
                  <div className="space-y-3">
                    {data.notifications.map((notif) => (
                      <div
                        key={notif.id}
                        className={`p-3 rounded-lg border ${
                          notif.is_read
                            ? 'border-slate-200 dark:border-slate-800 opacity-75'
                            : 'border-cyan-500/30 bg-cyan-500/5'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-semibold">{notif.title}</p>
                          {!notif.is_read && (
                            <button
                              onClick={() => handleMarkRead(notif.id)}
                              className="text-[11px] text-cyan-400 hover:underline shrink-0"
                            >
                              Mark read
                            </button>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                          {notif.message}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
