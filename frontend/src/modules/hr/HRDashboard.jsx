import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Layers,
  Users,
} from 'lucide-react';
import { DashboardShell } from '../../components/ui/DashboardShell';
import { HR_NAV_ITEMS } from '../../components/ui/navConfig';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { StatCard } from '../../components/ui/StatCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { dashboardService } from '../../services/dashboardService';

export function HRDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    dashboardService
      .getHRDashboard()
      .then((res) => setData(res))
      .catch((err) => setError(err.message || 'Failed to load HR dashboard.'))
      .finally(() => setLoading(false));
  }, []);

  const hrProfile = data?.user?.profile;
  const maxDomainCount = Math.max(
    1,
    ...(data?.domain_analytics || []).map((d) => d.candidate_count || 0)
  );

  return (
    <DashboardShell
      navItems={HR_NAV_ITEMS}
      title="HR Recruiter Dashboard"
      subtitle={
        hrProfile
          ? `${hrProfile.company_name} • ${hrProfile.designation}`
          : 'Talent pipeline & skill intelligence'
      }
    >
      {loading ? (
        <LoadingSpinner label="Loading HR command center..." />
      ) : error ? (
        <Card className="p-6 text-sm text-red-400">{error}</Card>
      ) : (
        <div className="space-y-6">
          {/* Welcome Banner */}
          <Card className="p-6 bg-gradient-to-r from-navy-800 via-navy-800 to-cyan-950/40 text-white border-cyan-500/20">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <Badge variant="purple" className="mb-2">
                  {hrProfile?.company_name || 'Recruiter Workspace'} • Verification:{' '}
                  {hrProfile?.verification_status || 'pending'}
                </Badge>
                <h2 className="text-xl sm:text-2xl font-bold">
                  Welcome, {data.user.full_name}
                </h2>
                <p className="mt-1 text-sm text-slate-300">
                  Review live fresher registrations across domains and prepare hiring pipelines.
                </p>
              </div>
              <Link
                to="/hr/domains"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-sm font-medium transition-colors"
              >
                <Layers className="w-4 h-4" />
                Browse 11 Domains
              </Link>
            </div>
          </Card>

          {/* 5 Core HR KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <StatCard
              title="Registered Candidates"
              value={data.metrics.total_candidates}
              icon={Users}
              accent="cyan"
            />
            <StatCard
              title="Job Openings"
              value={data.metrics.total_job_openings}
              icon={Briefcase}
              accent="purple"
            />
            <StatCard
              title="Total Applications"
              value={data.metrics.total_applications}
              icon={ClipboardList}
              accent="amber"
            />
            <StatCard
              title="Shortlisted"
              value={data.metrics.shortlisted_candidates}
              icon={CheckCircle2}
              accent="green"
            />
            <StatCard
              title="Interviews Scheduled"
              value={data.metrics.interviews_scheduled}
              icon={Calendar}
              accent="purple"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Candidate Domain Analytics */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-base">Candidate Skill & Domain Analytics</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Registered freshers grouped by preferred engineering domain
                  </p>
                </div>
                <Link to="/hr/domains" className="text-xs text-cyan-500 hover:text-cyan-400">
                  Manage →
                </Link>
              </div>

              <div className="space-y-3">
                {data.domain_analytics.slice(0, 7).map((dom) => {
                  const pct = Math.round(((dom.candidate_count || 0) / maxDomainCount) * 100);
                  return (
                    <div key={dom.id}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {dom.name}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {dom.candidate_count} candidate{dom.candidate_count === 1 ? '' : 's'}
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-purple-500 to-cyan-400"
                          style={{ width: `${Math.max(pct, dom.candidate_count > 0 ? 8 : 0)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* Recent Applications */}
            <Card className="p-6">
              <h3 className="font-semibold text-base mb-1">Recent Applications</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                Latest fresher submissions across your open positions
              </p>

              {data.recent_applications.length === 0 ? (
                <EmptyState
                  icon={ClipboardList}
                  title="No applications received yet"
                  description="Once candidates apply in Phase 2, applications and AI match scores will appear here."
                />
              ) : (
                <div className="space-y-3">
                  {data.recent_applications.map((app) => (
                    <div
                      key={app.id}
                      className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-between"
                    >
                      <div>
                        <p className="text-sm font-medium">{app.candidate_name}</p>
                        <p className="text-xs text-slate-500">
                          {app.job_title} • {app.company_name}
                        </p>
                      </div>
                      <Badge variant="purple">{app.status}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          {/* Newly Registered Freshers */}
          <Card className="p-6">
            <h3 className="font-semibold text-base mb-1">Recently Registered Freshers</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Live candidate pool from the SmartHire database
            </p>

            {data.recent_candidates.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No freshers registered yet"
                description="Fresh graduate accounts will appear here as candidates sign up."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 uppercase">
                      <th className="py-2.5 pr-4">Candidate</th>
                      <th className="py-2.5 pr-4">College & Degree</th>
                      <th className="py-2.5 pr-4">Grad Year</th>
                      <th className="py-2.5 pr-4">Preferred Domain</th>
                      <th className="py-2.5">Profile</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {data.recent_candidates.map((cand) => (
                      <tr key={cand.id}>
                        <td className="py-3 pr-4">
                          <p className="font-medium">{cand.full_name}</p>
                          <p className="text-xs text-slate-500">{cand.email}</p>
                        </td>
                        <td className="py-3 pr-4 text-xs">
                          <p>{cand.college_name}</p>
                          <p className="text-slate-500">{cand.degree}</p>
                        </td>
                        <td className="py-3 pr-4 text-xs">{cand.graduation_year}</td>
                        <td className="py-3 pr-4">
                          <Badge variant="cyan">{cand.preferred_domain || 'General'}</Badge>
                        </td>
                        <td className="py-3 text-xs font-medium">{cand.profile_completion}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      )}
    </DashboardShell>
  );
}
