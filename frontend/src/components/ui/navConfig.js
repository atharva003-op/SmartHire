import {
  Bell,
  Bot,
  Briefcase,
  Building2,
  CheckCircle2,
  FileText,
  Gauge,
  LayoutDashboard,
  Sparkles,
  UserCheck,
} from 'lucide-react';

export const FRESHER_NAV_ITEMS = [
  { to: '/fresher/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/fresher/profile', label: 'My Profile', icon: UserCheck },
  { to: '/fresher/companies', label: 'Companies', icon: Building2, badge: 'Phase 2' },
  { to: '/fresher/jobs', label: 'Job Openings', icon: Briefcase, badge: 'Phase 2' },
  { to: '/fresher/resume', label: 'Resume Upload', icon: FileText, badge: 'Phase 2' },
  { to: '/fresher/skill-analysis', label: 'Skill Gap Analysis', icon: Gauge, badge: 'Phase 3' },
  { to: '/fresher/assistant', label: 'AI Skill Assistant', icon: Bot, badge: 'Phase 4' },
  { to: '/fresher/notifications', label: 'Notifications', icon: Bell },
];

export const HR_NAV_ITEMS = [
  { to: '/hr/dashboard', label: 'HR Overview', icon: LayoutDashboard },
  { to: '/hr/domains', label: 'Job Domains', icon: Sparkles },
  { to: '/hr/candidates', label: 'Candidates', icon: UserCheck, badge: 'Phase 5' },
  { to: '/hr/ranking', label: 'AI Rankings', icon: Gauge, badge: 'Phase 3' },
  { to: '/hr/interviews', label: 'Interviews', icon: Briefcase, badge: 'Phase 5' },
  { to: '/hr/notifications', label: 'Notifications', icon: Bell },
];

export { CheckCircle2 };
