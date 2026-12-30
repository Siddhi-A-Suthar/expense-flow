import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Wallet,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  TrendingUp,
  ShieldCheck,
  PieChart,
  Sun,
  Moon,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

function getStrength(pw) {
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score; // 0..4
}

const STRENGTH_META = [
  { label: 'Too short', color: 'bg-expense', width: 'w-1/4' },
  { label: 'Weak', color: 'bg-orange-500', width: 'w-2/4' },
  { label: 'Good', color: 'bg-amber-500', width: 'w-3/4' },
  { label: 'Strong', color: 'bg-income', width: 'w-full' },
];

export default function AuthPage({ initialMode = 'login' }) {
  const { login, signup, loginDemo, theme, setTheme, backendStatus } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState(location.pathname === '/signup' ? 'signup' : initialMode);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [includeDemoData, setIncludeDemoData] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isSignup = mode === 'signup';
  const pwStrength = getStrength(password);
  const strengthInfo = STRENGTH_META[Math.max(0, pwStrength - 1)];

  const switchMode = (next) => {
    setMode(next);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (isSignup && !name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    const res = isSignup
      ? await signup({ name, email, password, includeDemoData })
      : await login({ email, password });
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }
    navigate('/');
  };

  const handleDemo = () => {
    loginDemo();
    navigate('/');
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-bg text-ink flex items-center justify-center p-4 sm:p-6">
      {/* Animated ambient gradient orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="animate-float absolute -top-28 -left-24 size-96 rounded-full bg-primary/20 blur-3xl" />
        <div
          className="animate-float absolute -bottom-32 -right-24 size-[28rem] rounded-full bg-accent/20 blur-3xl"
          style={{ animationDelay: '2.5s' }}
        />
      </div>

      {/* Theme toggle in corner */}
      <button
        type="button"
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        aria-label="Toggle theme"
        className="fixed right-4 top-4 z-20 grid size-10 place-items-center rounded-xl border border-line bg-card/80 backdrop-blur-md text-muted hover:text-ink transition cursor-pointer shadow-sm"
      >
        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      <div className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-3xl border border-line bg-card/85 shadow-2xl backdrop-blur-xl lg:grid-cols-12 animate-fade-in">
        {/* Creative Left Showcase Panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 p-8 text-white lg:col-span-5 lg:flex">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_55%)]" />

          <div className="relative">
            <div className="inline-flex items-center gap-2.5 rounded-2xl bg-white/15 px-3.5 py-2 backdrop-blur-md">
              <Wallet size={20} />
              <span className="text-base font-bold tracking-tight">ExpenseFlow</span>
            </div>

            <h1 className="mt-8 text-3xl font-extrabold leading-tight tracking-tight">
              Your money,
              <br />
              visualized in motion.
            </h1>
            <p className="mt-3 text-sm text-white/80 leading-relaxed">
              Track daily expenses, uncover spending patterns, and build effortless savings habits with an interactive workspace.
            </p>
          </div>

          {/* Interactive Mini Preview Card */}
          <div className="relative my-6 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-md transition-transform duration-300 hover:-translate-y-1">
            <div className="flex items-center justify-between text-xs text-white/75">
              <span>Monthly Savings Pulse</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-purple-400/25 px-2 py-0.5 text-purple-100 font-medium">
                <TrendingUp size={12} /> +24.8%
              </span>
            </div>
            <p className="mt-1 font-mono-num text-2xl font-bold">₹46,700</p>
            <div className="mt-3 flex items-end gap-1.5 h-12">
              {[38, 62, 48, 80, 56, 92, 74].map((h, idx) => (
                <div
                  key={idx}
                  className="flex-1 rounded-t-md bg-white/30 transition-all duration-300 hover:bg-white/80"
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
          </div>

          <div className="relative space-y-2.5 text-xs text-white/85">
            <div className="flex items-center gap-2.5">
              <PieChart size={15} className="text-blue-200 shrink-0" />
              <span>Interactive category donuts & 6-month cashflow</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck size={15} className="text-purple-200 shrink-0" />
              <span>Private per-account storage right in your browser</span>
            </div>
          </div>
        </div>

        {/* Auth Form Panel */}
        <div className="p-6 sm:p-10 lg:col-span-7 flex flex-col justify-center">
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <div className="flex items-center gap-2 text-lg font-bold">
              <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-md">
                <Wallet size={18} />
              </span>
              <span>ExpenseFlow</span>
            </div>
          </div>

          {/* Mode Toggle Pills */}
          <div className="mb-6 inline-grid grid-cols-2 rounded-xl bg-bg p-1 border border-line w-full sm:w-fit">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`rounded-lg px-5 py-2 text-sm font-semibold transition cursor-pointer ${
                !isSignup ? 'bg-card text-ink shadow-sm' : 'text-muted hover:text-ink'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode('signup')}
              className={`rounded-lg px-5 py-2 text-sm font-semibold transition cursor-pointer ${
                isSignup ? 'bg-card text-ink shadow-sm' : 'text-muted hover:text-ink'
              }`}
            >
              Create Account
            </button>
          </div>

          <h2 className="text-2xl font-bold tracking-tight">
            {isSignup ? 'Start your financial flow' : 'Welcome back'}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {isSignup
              ? 'Create a personal workspace in seconds.'
              : 'Sign in to access your dashboard and transactions.'}
          </p>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-expense/30 bg-expense/10 px-4 py-2.5 text-sm text-expense animate-fade-in"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            {isSignup && (
              <div>
                <label className="mb-1.5 block text-sm font-medium">Full name</label>
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Siddhi Suthar"
                    className="w-full rounded-xl border border-line bg-bg/60 py-2.5 pl-10 pr-3.5 text-sm outline-none transition focus:border-primary focus:bg-card focus:ring-4 focus:ring-primary/15"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-sm font-medium">Email address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-line bg-bg/60 py-2.5 pl-10 pr-3.5 text-sm outline-none transition focus:border-primary focus:bg-card focus:ring-4 focus:ring-primary/15"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isSignup ? 'At least 6 characters' : 'Enter your password'}
                  className="w-full rounded-xl border border-line bg-bg/60 py-2.5 pl-10 pr-10 text-sm outline-none transition focus:border-primary focus:bg-card focus:ring-4 focus:ring-primary/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink cursor-pointer"
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {isSignup && password.length > 0 && (
                <div className="mt-2 space-y-1">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-bg">
                    <div className={`h-full transition-all duration-300 ${strengthInfo.color} ${strengthInfo.width}`} />
                  </div>
                  <p className="text-xs text-muted">
                    Strength: <span className="font-medium text-ink">{strengthInfo.label}</span>
                  </p>
                </div>
              )}
            </div>

            {isSignup && (
              <label className="flex items-center gap-2.5 rounded-xl border border-line bg-bg/50 px-3.5 py-2.5 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeDemoData}
                  onChange={(e) => setIncludeDemoData(e.target.checked)}
                  className="size-4 accent-primary rounded"
                />
                <span>Preload sample transactions so I can explore charts right away</span>
              </label>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:brightness-110 active:scale-[0.99] disabled:opacity-60 cursor-pointer"
            >
              <span>{submitting ? 'Please wait...' : isSignup ? 'Create Account' : 'Sign In'}</span>
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
            </button>
          </form>

          <div className="my-5 flex items-center gap-3 text-xs text-muted">
            <div className="h-px flex-1 bg-line" />
            <span>or quick start</span>
            <div className="h-px flex-1 bg-line" />
          </div>

          <button
            type="button"
            onClick={handleDemo}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-bg/60 px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-primary/40 hover:bg-primary/5 cursor-pointer"
          >
            <Sparkles size={16} className="text-primary" />
            <span>Explore with Demo Account</span>
          </button>

          {!isSignup && (
            <p className="mt-3 text-center text-xs text-muted">
              Demo credentials: <code className="rounded bg-bg px-1.5 py-0.5">demo@expenseflow.app</code> /{' '}
              <code className="rounded bg-bg px-1.5 py-0.5">demo1234</code>
            </p>
          )}
          {backendStatus.checked && (
            <p className="mt-2 text-center text-[11px] text-muted">
              API:{' '}
              <span className={backendStatus.online ? 'text-income font-medium' : 'text-amber-500 font-medium'}>
                {backendStatus.online
                  ? backendStatus.supabaseConnected
                    ? 'Node.js + Supabase connected'
                    : 'Node.js online (Local DB active — add Supabase keys in .env to sync)'
                  : 'Offline (Demo mode available)'}
              </span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
