import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Briefcase, GraduationCap, Sparkles } from 'lucide-react';
import { useAuth } from './AuthContext';
import { domainService } from '../../services/domainService';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../components/ui/ToastContext';

const FALLBACK_DOMAINS = [
  'Web Development',
  'Frontend Development',
  'Backend Development',
  'Full Stack Development',
  'Data Science',
  'Artificial Intelligence',
  'Machine Learning',
  'Cybersecurity',
  'Cloud Computing',
  'Java Development',
  'Python Development',
];

export function SignupPage() {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'hr' ? 'hr' : 'fresher';
  const [role, setRole] = useState(initialRole);
  const [domains, setDomains] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [fresherForm, setFresherForm] = useState({
    full_name: '',
    email: '',
    password: '',
    phone: '',
    college_name: '',
    degree: '',
    graduation_year: '2026',
    preferred_domain: 'Frontend Development',
  });

  const [hrForm, setHrForm] = useState({
    full_name: '',
    email: '',
    password: '',
    company_name: '',
    designation: '',
    company_registration_details: '',
  });

  const { signupFresher, signupHR } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    domainService
      .listDomains()
      .then((res) => setDomains(res.domains || []))
      .catch(() => {
        setDomains(FALLBACK_DOMAINS.map((name, idx) => ({ id: idx + 1, name })));
      });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    setFormError('');
    setSubmitting(true);

    try {
      if (role === 'fresher') {
        const user = await signupFresher({
          ...fresherForm,
          graduation_year: Number(fresherForm.graduation_year),
        });
        addToast('Fresher account created! Welcome to SmartHire.', 'success');
        navigate('/fresher/dashboard', { replace: true, state: { user } });
      } else {
        const user = await signupHR(hrForm);
        addToast('HR account created! Welcome to SmartHire.', 'success');
        navigate('/hr/dashboard', { replace: true, state: { user } });
      }
    } catch (err) {
      setFormError(err.message || 'Unable to create account.');
      if (err.errors) {
        setFieldErrors(err.errors);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-4 py-10 bg-slate-50 dark:bg-navy-900">
      <div className="w-full max-w-xl">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to SmartHire
        </Link>

        <Card className="p-6 sm:p-8">
          <div className="flex items-center gap-2.5 mb-6">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-purple-600 to-cyan-500 flex items-center justify-center text-white">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Create your SmartHire account</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Choose your role to launch a tailored experience
              </p>
            </div>
          </div>

          {/* Role Switcher */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <button
              type="button"
              onClick={() => {
                setRole('fresher');
                setFieldErrors({});
                setFormError('');
              }}
              className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-sm font-medium transition-all ${
                role === 'fresher'
                  ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400'
                  : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-500'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              Fresher Candidate
            </button>

            <button
              type="button"
              onClick={() => {
                setRole('hr');
                setFieldErrors({});
                setFormError('');
              }}
              className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-sm font-medium transition-all ${
                role === 'hr'
                  ? 'border-purple-500 bg-purple-500/10 text-purple-400'
                  : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-500'
              }`}
            >
              <Briefcase className="w-4 h-4" />
              HR / Recruiter
            </button>
          </div>

          {formError && (
            <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-400">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {role === 'fresher' ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    id="f_name"
                    label="Full name"
                    required
                    placeholder="Ananya Sharma"
                    value={fresherForm.full_name}
                    error={fieldErrors.full_name}
                    onChange={(e) => setFresherForm({ ...fresherForm, full_name: e.target.value })}
                  />
                  <Input
                    id="f_email"
                    label="Email address"
                    type="email"
                    required
                    placeholder="ananya@college.edu"
                    value={fresherForm.email}
                    error={fieldErrors.email}
                    onChange={(e) => setFresherForm({ ...fresherForm, email: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    id="f_password"
                    label="Password (min 8 chars, letter + number)"
                    type="password"
                    required
                    placeholder="••••••••"
                    value={fresherForm.password}
                    error={fieldErrors.password}
                    onChange={(e) => setFresherForm({ ...fresherForm, password: e.target.value })}
                  />
                  <Input
                    id="f_phone"
                    label="Phone number"
                    required
                    placeholder="+91 98765 43210"
                    value={fresherForm.phone}
                    error={fieldErrors.phone}
                    onChange={(e) => setFresherForm({ ...fresherForm, phone: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    id="f_college"
                    label="College name"
                    required
                    placeholder="NIT Trichy"
                    value={fresherForm.college_name}
                    error={fieldErrors.college_name}
                    onChange={(e) => setFresherForm({ ...fresherForm, college_name: e.target.value })}
                  />
                  <Input
                    id="f_degree"
                    label="Degree"
                    required
                    placeholder="B.Tech Computer Science"
                    value={fresherForm.degree}
                    error={fieldErrors.degree}
                    onChange={(e) => setFresherForm({ ...fresherForm, degree: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    id="f_grad_year"
                    label="Graduation year"
                    type="number"
                    min="2015"
                    max="2035"
                    required
                    value={fresherForm.graduation_year}
                    error={fieldErrors.graduation_year}
                    onChange={(e) =>
                      setFresherForm({ ...fresherForm, graduation_year: e.target.value })
                    }
                  />
                  <Select
                    id="f_domain"
                    label="Preferred job domain"
                    value={fresherForm.preferred_domain}
                    error={fieldErrors.preferred_domain}
                    onChange={(e) =>
                      setFresherForm({ ...fresherForm, preferred_domain: e.target.value })
                    }
                  >
                    {(domains.length > 0
                      ? domains
                      : FALLBACK_DOMAINS.map((name, i) => ({ id: i, name }))
                    ).map((d) => (
                      <option key={d.id || d.name} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </Select>
                </div>
              </>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    id="h_name"
                    label="Full name"
                    required
                    placeholder="Rohan Mehta"
                    value={hrForm.full_name}
                    error={fieldErrors.full_name}
                    onChange={(e) => setHrForm({ ...hrForm, full_name: e.target.value })}
                  />
                  <Input
                    id="h_email"
                    label="Official email"
                    type="email"
                    required
                    placeholder="rohan@company.com"
                    value={hrForm.email}
                    error={fieldErrors.email}
                    onChange={(e) => setHrForm({ ...hrForm, email: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    id="h_password"
                    label="Password (min 8 chars, letter + number)"
                    type="password"
                    required
                    placeholder="••••••••"
                    value={hrForm.password}
                    error={fieldErrors.password}
                    onChange={(e) => setHrForm({ ...hrForm, password: e.target.value })}
                  />
                  <Input
                    id="h_company"
                    label="Company name"
                    required
                    placeholder="NovaStack Labs"
                    value={hrForm.company_name}
                    error={fieldErrors.company_name}
                    onChange={(e) => setHrForm({ ...hrForm, company_name: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    id="h_designation"
                    label="Designation"
                    required
                    placeholder="Talent Acquisition Lead"
                    value={hrForm.designation}
                    error={fieldErrors.designation}
                    onChange={(e) => setHrForm({ ...hrForm, designation: e.target.value })}
                  />
                  <Input
                    id="h_reg"
                    label="Company registration / verification details"
                    required
                    placeholder="CIN / GSTIN / Official LinkedIn URL"
                    value={hrForm.company_registration_details}
                    error={fieldErrors.company_registration_details}
                    onChange={(e) =>
                      setHrForm({ ...hrForm, company_registration_details: e.target.value })
                    }
                  />
                </div>
              </>
            )}

            <Button type="submit" disabled={submitting} className="w-full" size="lg">
              {submitting
                ? 'Creating account...'
                : role === 'fresher'
                  ? 'Create Fresher Account'
                  : 'Create HR Account'}
            </Button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="text-cyan-400 hover:text-cyan-300 font-medium">
              Sign in
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
