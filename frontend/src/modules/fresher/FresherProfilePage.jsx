import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { DashboardShell } from '../../components/ui/DashboardShell';
import { FRESHER_NAV_ITEMS } from '../../components/ui/navConfig';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { dashboardService } from '../../services/dashboardService';
import { useAuth } from '../auth/AuthContext';
import { useToast } from '../../components/ui/ToastContext';

export function FresherProfilePage() {
  const { setUser } = useAuth();
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [completion, setCompletion] = useState(60);
  const [form, setForm] = useState({
    phone: '',
    college_name: '',
    degree: '',
    graduation_year: '',
    headline: '',
    bio: '',
    location: '',
    github_url: '',
    linkedin_url: '',
    portfolio_url: '',
  });

  useEffect(() => {
    dashboardService
      .getFresherProfile()
      .then((res) => {
        const p = res.user?.profile || {};
        setCompletion(p.profile_completion || 60);
        setForm({
          phone: p.phone || '',
          college_name: p.college_name || '',
          degree: p.degree || '',
          graduation_year: String(p.graduation_year || ''),
          headline: p.headline || '',
          bio: p.bio || '',
          location: p.location || '',
          github_url: p.github_url || '',
          linkedin_url: p.linkedin_url || '',
          portfolio_url: p.portfolio_url || '',
        });
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await dashboardService.updateFresherProfile({
        ...form,
        graduation_year: Number(form.graduation_year),
      });
      setUser(res.user);
      setCompletion(res.user?.profile?.profile_completion || completion);
      addToast('Profile updated successfully!', 'success');
    } catch (err) {
      addToast(err.message || 'Failed to update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell
      navItems={FRESHER_NAV_ITEMS}
      title="My Profile"
      subtitle="Keep your academic and portfolio details current to boost profile completion"
    >
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="max-w-3xl space-y-6">
          <Card className="p-6">
            <ProgressBar value={completion} label="Profile Completion Score" />
          </Card>

          <Card className="p-6">
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  id="p_phone"
                  label="Phone number"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
                <Input
                  id="p_location"
                  label="Current city / location"
                  placeholder="Bengaluru, India"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Input
                  id="p_college"
                  label="College name"
                  value={form.college_name}
                  onChange={(e) => setForm({ ...form, college_name: e.target.value })}
                />
                <Input
                  id="p_degree"
                  label="Degree"
                  value={form.degree}
                  onChange={(e) => setForm({ ...form, degree: e.target.value })}
                />
                <Input
                  id="p_grad"
                  label="Graduation year"
                  type="number"
                  value={form.graduation_year}
                  onChange={(e) => setForm({ ...form, graduation_year: e.target.value })}
                />
              </div>

              <Input
                id="p_headline"
                label="Professional headline"
                placeholder="Aspiring Full Stack Developer | React, Python & MySQL"
                value={form.headline}
                onChange={(e) => setForm({ ...form, headline: e.target.value })}
              />

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Short bio
                </label>
                <textarea
                  rows={3}
                  placeholder="Summarize your technical focus, projects, and career goals..."
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  className="w-full rounded-lg px-3.5 py-2 text-sm bg-white dark:bg-navy-900 border border-slate-300 dark:border-slate-700 focus:border-purple-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Input
                  id="p_github"
                  label="GitHub URL"
                  placeholder="https://github.com/username"
                  value={form.github_url}
                  onChange={(e) => setForm({ ...form, github_url: e.target.value })}
                />
                <Input
                  id="p_linkedin"
                  label="LinkedIn URL"
                  placeholder="https://linkedin.com/in/username"
                  value={form.linkedin_url}
                  onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })}
                />
                <Input
                  id="p_portfolio"
                  label="Portfolio URL"
                  placeholder="https://yoursite.dev"
                  value={form.portfolio_url}
                  onChange={(e) => setForm({ ...form, portfolio_url: e.target.value })}
                />
              </div>

              <div className="pt-2">
                <Button type="submit" disabled={saving}>
                  <Save className="w-4 h-4" />
                  {saving ? 'Saving...' : 'Save Profile'}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </DashboardShell>
  );
}
