import { useEffect, useState } from 'react';
import { Layers } from 'lucide-react';
import { DashboardShell } from '../../components/ui/DashboardShell';
import { FRESHER_NAV_ITEMS, HR_NAV_ITEMS } from '../../components/ui/navConfig';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { useAuth } from '../../modules/auth/AuthContext';

export function ModuleRoadmapPage({ title, subtitle, phase, features, statusLoader }) {
  const { user } = useAuth();
  const [statusData, setStatusData] = useState(null);
  const navItems = user?.role === 'hr' ? HR_NAV_ITEMS : FRESHER_NAV_ITEMS;

  useEffect(() => {
    if (statusLoader) {
      statusLoader()
        .then((res) => setStatusData(res))
        .catch(() => setStatusData(null));
    }
  }, [statusLoader]);

  return (
    <DashboardShell navItems={navItems} title={title} subtitle={subtitle}>
      <Card className="p-7 max-w-3xl">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <Badge variant="purple">{phase}</Badge>
            <h2 className="mt-1 text-lg font-bold">{title}</h2>
          </div>
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{subtitle}</p>

        {statusData && (
          <div className="mt-4 p-4 rounded-xl bg-slate-100 dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-xs space-y-1">
            <p className="font-semibold text-cyan-500">Live Backend Module Contract Connected</p>
            <p className="text-slate-600 dark:text-slate-400">{statusData.message}</p>
            {statusData.is_mock_mode !== undefined && (
              <p className="text-amber-400">
                Mode: {statusData.is_mock_mode ? 'Demo/Mock Mode (No GEMINI_API_KEY set)' : 'Gemini Live Configured'}
              </p>
            )}
          </div>
        )}

        <div className="mt-6">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
            Planned Capabilities
          </h3>
          <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
            {features.map((feat) => (
              <li key={feat} className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                {feat}
              </li>
            ))}
          </ul>
        </div>
      </Card>
    </DashboardShell>
  );
}
