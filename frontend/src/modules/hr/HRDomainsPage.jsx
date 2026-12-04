import { useEffect, useState } from 'react';
import { Layers, Users } from 'lucide-react';
import { DashboardShell } from '../../components/ui/DashboardShell';
import { HR_NAV_ITEMS } from '../../components/ui/navConfig';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { domainService } from '../../services/domainService';

export function HRDomainsPage() {
  const [domains, setDomains] = useState([]);
  const [selectedSlug, setSelectedSlug] = useState('');
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingCands, setLoadingCands] = useState(false);

  useEffect(() => {
    domainService
      .listDomains()
      .then((res) => {
        const list = res.domains || [];
        setDomains(list);
        if (list.length > 0) {
          selectDomain(list[0].slug);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const selectDomain = async (slug) => {
    setSelectedSlug(slug);
    setLoadingCands(true);
    try {
      const res = await domainService.getDomainCandidates(slug);
      setCandidates(res.candidates || []);
    } finally {
      setLoadingCands(false);
    }
  };

  return (
    <DashboardShell
      navItems={HR_NAV_ITEMS}
      title="Domain Management"
      subtitle="Select an engineering domain to view registered fresher candidates"
    >
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-2">
            {domains.map((dom) => (
              <button
                key={dom.id}
                onClick={() => selectDomain(dom.slug)}
                className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                  selectedSlug === dom.slug
                    ? 'border-purple-500 bg-purple-500/10'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-800 hover:border-slate-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-sm">{dom.name}</span>
                  <Layers className="w-4 h-4 text-purple-400" />
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                  {dom.description}
                </p>
              </button>
            ))}
          </div>

          <Card className="lg:col-span-2 p-6">
            <h3 className="font-semibold text-base mb-1">
              {domains.find((d) => d.slug === selectedSlug)?.name || 'Domain'} Candidates
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
              Freshers who selected this domain during registration
            </p>

            {loadingCands ? (
              <LoadingSpinner label="Loading candidates..." />
            ) : candidates.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No candidates in this domain yet"
                description="When freshers register with this preferred job domain, they will appear here."
              />
            ) : (
              <div className="space-y-3">
                {candidates.map((cand) => (
                  <div
                    key={cand.id}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-semibold text-sm">{cand.full_name}</p>
                      <p className="text-xs text-slate-500">
                        {cand.email} • {cand.college_name} ({cand.degree}, {cand.graduation_year})
                      </p>
                    </div>
                    <Badge variant="cyan">{cand.profile_completion}% Profile</Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}
    </DashboardShell>
  );
}
