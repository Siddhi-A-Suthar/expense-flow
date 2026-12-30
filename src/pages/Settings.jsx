import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sun, Moon, LogOut, UserCheck, Database } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { card, Button, Field } from '../components/common/ui';
import { CURRENCIES } from '../utils/constants';

export default function Settings() {
  const { user, updateProfile, logout, theme, setTheme, currency, setCurrency, clearAll, backendStatus } = useApp();
  const [name, setName] = useState(user?.name || '');
  const navigate = useNavigate();

  const saveProfile = (e) => {
    e.preventDefault();
    if (name.trim()) updateProfile({ name });
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-extrabold tracking-tight">Settings</h1>

      {/* Profile Section */}
      <section className={`${card} space-y-4`}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold">Account Profile</h2>
            <p className="text-xs text-muted">{user?.email}</p>
          </div>
          <Button
            variant="outline"
            onClick={() => {
              logout();
              navigate('/login');
            }}
          >
            <LogOut size={15} />
            <span>Sign Out</span>
          </Button>
        </div>
        <form onSubmit={saveProfile} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <Field label="Display Name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <Button type="submit">
            <UserCheck size={15} />
            <span>Save Name</span>
          </Button>
        </form>
      </section>

      {/* Appearance */}
      <section className={`${card} space-y-3`}>
        <h2 className="font-bold">Appearance</h2>
        <div className="grid grid-cols-2 gap-3">
          {[
            { id: 'light', label: 'Light Mode', icon: Sun },
            { id: 'dark', label: 'Dark Mode', icon: Moon },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTheme(id)}
              aria-pressed={theme === id}
              className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold transition cursor-pointer ${
                theme === id ? 'border-primary bg-primary/10 text-primary' : 'border-line bg-bg/50 text-muted hover:text-ink'
              }`}
            >
              <Icon size={16} />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Currency */}
      {/* Database & Backend Status */}
      <section className={`${card} space-y-2`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database size={17} className="text-primary" />
            <h2 className="font-bold">Node.js & Supabase</h2>
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              backendStatus.online && backendStatus.supabaseConnected
                ? 'bg-income/15 text-income'
                : backendStatus.online
                ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                : 'bg-expense/15 text-expense'
            }`}
          >
            {backendStatus.online && backendStatus.supabaseConnected
              ? 'Connected'
              : backendStatus.online
              ? 'Supabase keys needed'
              : 'Server offline'}
          </span>
        </div>
        <p className="text-xs text-muted">
          {user?.isDemo
            ? 'You are currently using the local Demo Account. Sign up or sign in to sync with Supabase.'
            : 'Your account and transactions are synced with Supabase through the Node.js Express API.'}
        </p>
      </section>

      <section className={card}>
        <Field label="Currency" as="select" value={currency} onChange={(e) => setCurrency(e.target.value)}>
          {Object.keys(CURRENCIES).map((c) => (
            <option key={c}>{c}</option>
          ))}
        </Field>
      </section>

      {/* Data */}
      <section className={`${card} space-y-3`}>
        <h2 className="font-bold">Data Management</h2>
        <p className="text-sm text-muted">Removes every transaction stored for your account in this browser.</p>
        <Button
          variant="danger"
          onClick={() => window.confirm('Delete all transactions? This cannot be undone.') && clearAll()}
        >
          Clear all data
        </Button>
      </section>

      {/* Database & Backend Status */}
      <section className={`${card} space-y-2`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database size={17} className="text-primary" />
            <h2 className="font-bold">Node.js & Supabase</h2>
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              backendStatus.online && backendStatus.supabaseConnected
                ? 'bg-income/15 text-income'
                : backendStatus.online
                ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                : 'bg-expense/15 text-expense'
            }`}
          >
            {backendStatus.online && backendStatus.supabaseConnected
              ? 'Connected'
              : backendStatus.online
              ? 'Supabase keys needed'
              : 'Server offline'}
          </span>
        </div>
        <p className="text-xs text-muted">
          {user?.isDemo
            ? 'You are currently using the local Demo Account. Sign up or sign in to sync with Supabase.'
            : 'Your account and transactions are synced with Supabase through the Node.js Express API.'}
        </p>
      </section>

      <section className={card}>
        <h2 className="font-bold">About</h2>
        <p className="mt-1 text-sm text-muted">
          ExpenseFlow 2.0 · React 19, Vite, Tailwind CSS 4. Your account and transactions stay private in your browser's localStorage.
        </p>
      </section>
    </div>
  );
}
