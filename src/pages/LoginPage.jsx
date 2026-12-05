import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Shield, Stethoscope, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const DEMO_ACCOUNTS = [
  {
    role: 'Patient',
    email: 'patient@pulsecare.hms',
    pass: 'Patient@123',
    icon: User,
    accent: 'border-emerald-400/30 hover:border-emerald-400 text-emerald-300',
    note: 'Book visits & view Rx',
  },
  {
    role: 'Doctor',
    email: 'doctor@pulsecare.hms',
    pass: 'Doctor@123',
    icon: Stethoscope,
    accent: 'border-cyan-400/30 hover:border-cyan-400 text-cyan-300',
    note: 'Confirm & prescribe',
  },
  {
    role: 'Admin',
    email: 'admin@pulsecare.hms',
    pass: 'Admin@123',
    icon: Shield,
    accent: 'border-amber-400/30 hover:border-amber-400 text-amber-300',
    note: 'Manage staff & metrics',
  },
];

export default function LoginPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const bookDoctorId = location.state?.bookDoctorId || null;

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [filledRole, setFilledRole] = useState('');

  const destinationAfterAuth = bookDoctorId
    ? `/dashboard?doctor=${bookDoctorId}`
    : '/dashboard';

  const handleQuickFill = (account) => {
    setMode('login');
    setError('');
    setEmail(account.email);
    setPassword(account.pass);
    setFilledRole(account.role);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register({ name, email, password, phone });
      }
      navigate(destinationAfterAuth, { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Authentication failed. Please verify your details and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="border-b border-slate-800/80 px-4 py-4 sm:px-8">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between">
          <Link
            to="/"
            className="text-lg font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0"
          >
            PulseCare HMS
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 hover:text-cyan-400 transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Directory</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-md">
          {bookDoctorId && (
            <div className="mb-5 rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-4 py-3 text-sm text-cyan-200">
              Sign in or register as a patient to continue booking your selected
              specialist.
            </div>
          )}

          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4 border-b border-slate-800 pb-5">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-50">
                  {mode === 'login' ? 'Sign In to PulseCare' : 'Patient Registration'}
                </h1>
                <p className="mt-1 text-sm text-slate-400">
                  {mode === 'login'
                    ? 'Access your clinical dashboard and appointments.'
                    : 'Create a patient account to book specialist visits.'}
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-1 rounded-lg bg-slate-950 p-1 border border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`rounded-md py-2 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  mode === 'login'
                    ? 'bg-slate-800 text-slate-50'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                  setFilledRole('');
                }}
                className={`rounded-md py-2 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  mode === 'register'
                    ? 'bg-slate-800 text-slate-50'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Create Account
              </button>
            </div>

            {mode === 'login' && (
              <div className="mt-6">
                <p className="text-xs font-medium text-slate-400">
                  Quick-Fill Demo Accounts
                </p>
                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  {DEMO_ACCOUNTS.map((acc) => {
                    const Icon = acc.icon;
                    const active = filledRole === acc.role;
                    return (
                      <button
                        key={acc.role}
                        type="button"
                        onClick={() => handleQuickFill(acc)}
                        className={`rounded-lg border bg-slate-950 p-2.5 text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-cyan-400 ring-1 ring-cyan-400/50'
                            : `${acc.accent}`
                        }`}
                      >
                        <div className="flex items-center gap-1.5 text-xs font-semibold">
                          <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{acc.role}</span>
                        </div>
                        <p className="mt-1 text-[11px] text-slate-400 leading-tight">
                          {acc.note}
                        </p>
                      </button>
                    );
                  })}
                </div>
                {filledRole && (
                  <p className="mt-2 text-xs text-cyan-300">
                    {filledRole} demo credentials filled — press Sign In below.
                  </p>
                )}
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mt-5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {mode === 'register' && (
                <>
                  <div>
                    <label
                      htmlFor="full-name"
                      className="block text-sm font-medium text-slate-300"
                    >
                      Full Name
                    </label>
                    <input
                      id="full-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Jordan Patel"
                      className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="phone-number"
                      className="block text-sm font-medium text-slate-300"
                    >
                      Phone Number
                    </label>
                    <input
                      id="phone-number"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (415) 555-0192"
                      className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
                    />
                  </div>
                </>
              )}

              <div>
                <label
                  htmlFor="email-input"
                  className="block text-sm font-medium text-slate-300"
                >
                  Email Address
                </label>
                <input
                  id="email-input"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@pulsecare.hms"
                  className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
                />
              </div>

              <div>
                <label
                  htmlFor="password-input"
                  className="block text-sm font-medium text-slate-300"
                >
                  Password
                </label>
                <input
                  id="password-input"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="mt-1.5 w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 w-full rounded-lg bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-300 disabled:opacity-60 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                {submitting
                  ? 'Processing...'
                  : mode === 'login'
                    ? 'Sign In'
                    : 'Create Patient Account'}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
