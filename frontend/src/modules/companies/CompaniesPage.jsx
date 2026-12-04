import { useEffect, useState } from 'react';
import { Building2, MapPin, Users } from 'lucide-react';
import { DashboardShell } from '../../components/ui/DashboardShell';
import { FRESHER_NAV_ITEMS } from '../../components/ui/navConfig';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { companyService } from '../../services/companyService';

export function CompaniesPage() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    companyService
      .listCompanies()
      .then((res) => setCompanies(res.companies || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell
      navItems={FRESHER_NAV_ITEMS}
      title="Companies"
      subtitle="Explore verified employers hiring fresh graduates (Full company details & applications expand in Phase 2)"
    >
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {companies.map((c) => (
            <Card key={c.id} className="p-6 flex flex-col justify-between" hover>
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500/20 to-cyan-500/20 text-cyan-400 flex items-center justify-center">
                    <Building2 className="w-5 h-5" />
                  </div>
                  {c.is_demo && <Badge variant="warning">Demo Seed</Badge>}
                </div>
                <h3 className="mt-4 font-bold text-base">{c.name}</h3>
                <p className="text-xs text-purple-400 font-medium">{c.industry}</p>
                <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {c.description}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {c.headquarters_location}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" />
                  {c.open_roles_count} open role{c.open_roles_count === 1 ? '' : 's'}
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
