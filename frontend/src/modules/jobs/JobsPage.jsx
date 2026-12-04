import { useEffect, useState } from 'react';
import { Briefcase, MapPin } from 'lucide-react';
import { DashboardShell } from '../../components/ui/DashboardShell';
import { FRESHER_NAV_ITEMS } from '../../components/ui/navConfig';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { jobService } from '../../services/jobService';

export function JobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    jobService
      .listJobs()
      .then((res) => setJobs(res.jobs || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell
      navItems={FRESHER_NAV_ITEMS}
      title="Job Openings"
      subtitle="Fresher roles & required skill blueprints (Direct application flow unlocks in Phase 2)"
    >
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <Card key={job.id} className="p-6" hover>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Briefcase className="w-4 h-4 text-purple-400" />
                    <h3 className="font-bold text-base">{job.title}</h3>
                    {job.is_demo && <Badge variant="warning">Demo Seed</Badge>}
                    <Badge variant="cyan">{job.domain_name}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                    <span>{job.company_name}</span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {job.location} ({job.work_mode})
                    </span>
                  </p>
                </div>
                <Badge variant="neutral">{job.experience_requirement}</Badge>
              </div>

              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{job.description}</p>

              {job.required_skills?.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {job.required_skills.map((sk) => (
                    <Badge key={sk.skill_name} variant={sk.importance === 'mandatory' ? 'purple' : 'neutral'}>
                      {sk.skill_name}
                    </Badge>
                  ))}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
