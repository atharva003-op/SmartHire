import { useEffect, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { DashboardShell } from '../../components/ui/DashboardShell';
import { FRESHER_NAV_ITEMS, HR_NAV_ITEMS } from '../../components/ui/navConfig';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { notificationService } from '../../services/notificationService';
import { useAuth } from '../auth/AuthContext';

export function NotificationsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    notificationService
      .list()
      .then((res) => setItems(res.notifications || []))
      .finally(() => setLoading(false));
  }, []);

  const markRead = async (id) => {
    await notificationService.markRead(id);
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: 1 } : n)));
  };

  const navItems = user?.role === 'hr' ? HR_NAV_ITEMS : FRESHER_NAV_ITEMS;

  return (
    <DashboardShell
      navItems={navItems}
      title="Notifications"
      subtitle="Platform updates, AI analysis alerts, and HR communications"
    >
      {loading ? (
        <LoadingSpinner />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications yet"
          description="You will see system alerts, resume analysis completions, and HR messages here."
        />
      ) : (
        <div className="max-w-3xl space-y-3">
          {items.map((n) => (
            <Card key={n.id} className="p-4 flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-semibold text-sm">{n.title}</h4>
                  <Badge variant={n.is_read ? 'neutral' : 'cyan'}>
                    {n.is_read ? 'Read' : 'New'}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{n.message}</p>
              </div>
              {!n.is_read && (
                <button
                  onClick={() => markRead(n.id)}
                  className="inline-flex items-center gap-1 text-xs text-cyan-500 hover:underline shrink-0"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Mark read
                </button>
              )}
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
