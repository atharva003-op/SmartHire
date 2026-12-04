import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BrainCircuit,
  Building2,
  CheckCircle2,
  FileSearch,
  GraduationCap,
  Layers,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { useAuth } from '../auth/AuthContext';

export function LandingPage() {
  const { isAuthenticated, user } = useAuth();
  const dashboardPath = user?.role === 'hr' ? '/hr/dashboard' : '/fresher/dashboard';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-navy-900 text-slate-900 dark:text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-navy-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-cyan-500 flex items-center justify-center text-white">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="font-bold text-lg tracking-tight">SmartHire</span>
            <Badge variant="purple" className="hidden sm:inline-flex">
              Phase 1 Foundation
            </Badge>
          </div>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link to={dashboardPath}>
                <Button size="sm">
                  Go to Dashboard <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Sign In
                  </Button>
                </Link>
                <Link to="/signup">
                  <Button size="sm">Get Started</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-20 sm:pt-24 sm:pb-28">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[720px] h-[360px] bg-purple-600/15 blur-3xl rounded-full" />
          <div className="absolute top-32 right-1/4 w-[420px] h-[280px] bg-cyan-500/10 blur-3xl rounded-full" />
        </div>

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Badge variant="cyan" className="mb-5">
            AI-Powered Fresher Recruitment & Skill Assessment
          </Badge>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight">
            Hire Job-Ready Freshers with{' '}
            <span className="gradient-text">Transparent AI Skill Intelligence</span>
          </h1>

          <p className="mt-6 text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            SmartHire connects fresh graduates and HR teams through evidence-based resume parsing,
            skill-gap diagnostics, transparent candidate ranking, and personalized career roadmaps.
          </p>

          <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/signup?role=fresher">
              <Button size="lg" className="w-full sm:w-auto">
                <GraduationCap className="w-4 h-4" />
                Join as Fresher
              </Button>
            </Link>
            <Link to="/signup?role=hr">
              <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                <Building2 className="w-4 h-4" />
                Hire as HR / Recruiter
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Dual Experience Section */}
      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-7 border-cyan-500/20">
            <Badge variant="cyan" className="mb-3">
              For Freshers
            </Badge>
            <h2 className="text-xl font-bold">From Resume Upload to Job Readiness</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Discover verified opportunities, get evidence-backed skill gap reports, and follow an
              AI-guided roadmap tailored to your target role.
            </p>
            <ul className="mt-5 space-y-2.5 text-sm">
              {[
                'Role-tailored Fresher Dashboard with profile completion tracking',
                'PDF & DOCX resume extraction with evidence confidence (Phase 2/3)',
                'Green / Yellow / Red visual skill-gap analysis & roadmap',
                'Direct HR feedback, interview links, and career AI assistant',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                  <span className="text-slate-700 dark:text-slate-300">{item}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-7 border-purple-500/20">
            <Badge variant="purple" className="mb-3">
              For HR & Recruiters
            </Badge>
            <h2 className="text-xl font-bold">Transparent Candidate Ranking, Human Final Say</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Organize freshers across 11 engineering domains, review AI-assisted 0–100 score
              breakdowns, schedule interviews, and send constructive feedback.
            </p>
            <ul className="mt-5 space-y-2.5 text-sm">
              {[
                'Dedicated HR Command Center with live candidate & domain analytics',
                'Fair, explainable 0–100 ranking without sensitive attributes',
                'Skill-gap report review with personalized email feedback',
                'Google Meet / Zoom interview scheduling workflow (Phase 5)',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-purple-400 mt-0.5 shrink-0" />
                  <span className="text-slate-700 dark:text-slate-300">{item}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </section>

      {/* Modular Architecture Highlights */}
      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold">Built for Incremental Growth</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Modular React + Flask + MySQL architecture with clean phase boundaries
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: ShieldCheck,
              title: 'Role-Based Auth',
              desc: 'PBKDF2 password hashing, JWT sessions, token revocation, and protected routes.',
            },
            {
              icon: FileSearch,
              title: 'Evidence-First AI',
              desc: 'Extracts skills with resume evidence & confidence—never mere keyword guessing.',
            },
            {
              icon: TrendingUp,
              title: 'Explainable Ranking',
              desc: 'Transparent 100-point rubric across skills, projects, internships, and education.',
            },
            {
              icon: Layers,
              title: '17-Table MySQL Schema',
              desc: 'Normalized relational schema separating analyses, skill matches, and feedback.',
            },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <Card key={feat.title} className="p-5" hover>
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500/20 to-cyan-500/20 text-cyan-400 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-sm">{feat.title}</h3>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {feat.desc}
                </p>
              </Card>
            );
          })}
        </div>
      </section>

      <footer className="border-t border-slate-200 dark:border-slate-800 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center justify-center gap-2 mb-1">
          <BrainCircuit className="w-4 h-4 text-purple-400" />
          <span className="font-semibold text-slate-700 dark:text-slate-300">SmartHire</span>
        </div>
        Phase 1 Foundation • React + Flask + MySQL + Gemini-ready AI Architecture
      </footer>
    </div>
  );
}
