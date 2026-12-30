import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Bell,
  Plus,
  Wallet,
  Sun,
  Moon,
  LogOut,
  Settings,
  TrendingDown,
  PiggyBank,
  ChevronDown,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useTransactions } from '../../hooks/useTransactions';
import { expenseByCategory } from '../../utils/calculations';

export default function Header({ onQuickAdd }) {
  const [q, setQ] = useState('');
  const [openMenu, setOpenMenu] = useState(null); // 'notif' | 'profile' | null
  const { user, logout, theme, setTheme } = useApp();
  const { transactions, summary, fmt } = useTransactions();
  const navigate = useNavigate();
  const searchRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === 'Escape') setOpenMenu(null);
    };
    const onClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpenMenu(null);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const submit = (e) => {
    e.preventDefault();
    navigate(`/transactions?q=${encodeURIComponent(q)}`);
  };

  const topCategory = expenseByCategory(transactions)[0];
  const savingsRate = summary.income ? Math.round((summary.balance / summary.income) * 100) : 0;
  const initials = (user?.name || 'U')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-card/85 px-4 py-3 backdrop-blur-md md:px-6">
      <Link to="/" className="flex items-center gap-2 font-bold md:hidden">
        <span className="grid size-8 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 text-white">
          <Wallet size={16} />
        </span>
      </Link>

      <form onSubmit={submit} className="relative flex-1 max-w-md">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
        <input
          ref={searchRef}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Search transactions"
          placeholder="Search transactions..."
          className="w-full rounded-xl border border-line bg-bg/60 py-2 pl-10 pr-10 text-sm outline-none transition focus:border-primary focus:bg-card focus:ring-4 focus:ring-primary/15"
        />
        <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 hidden rounded-md border border-line bg-card px-1.5 py-0.5 text-[10px] font-semibold text-muted sm:inline">
          /
        </kbd>
      </form>

      <div ref={menuRef} className="relative ml-auto flex items-center gap-2 sm:gap-2.5">
        <button
          type="button"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          aria-label="Toggle theme"
          className="grid size-9 place-items-center rounded-xl border border-line bg-bg/50 text-muted hover:text-ink hover:bg-bg transition cursor-pointer"
        >
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        {/* Notifications Popover */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu((m) => (m === 'notif' ? null : 'notif'))}
            aria-label="Notifications"
            className="relative grid size-9 place-items-center rounded-xl border border-line bg-bg/50 text-muted hover:text-ink hover:bg-bg transition cursor-pointer"
          >
            <Bell size={17} />
            {transactions.length > 0 && <span className="absolute right-2 top-2 size-2 rounded-full bg-primary" />}
          </button>

          {openMenu === 'notif' && (
            <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-line bg-card p-3 shadow-xl animate-fade-in">
              <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-muted">Smart Insights</p>
              <div className="space-y-2 text-xs">
                <div className="flex items-start gap-2.5 rounded-xl bg-bg/70 p-2.5">
                  <TrendingDown size={15} className="mt-0.5 text-expense shrink-0" />
                  <div>
                    <p className="font-semibold">Top Spending</p>
                    <p className="text-muted">
                      {topCategory ? `${topCategory.name} leads at ${fmt(topCategory.value)}` : 'No expenses recorded yet'}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 rounded-xl bg-bg/70 p-2.5">
                  <PiggyBank size={15} className="mt-0.5 text-income shrink-0" />
                  <div>
                    <p className="font-semibold">Savings Pulse</p>
                    <p className="text-muted">You are saving {savingsRate}% of your total income.</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu((m) => (m === 'profile' ? null : 'profile'))}
            aria-label="Profile menu"
            className="flex items-center gap-2 rounded-xl border border-line bg-bg/50 py-1 pl-1 pr-2.5 hover:bg-bg transition cursor-pointer"
          >
            <span className="grid size-7 place-items-center rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 text-xs font-bold text-white">
              {initials}
            </span>
            <span className="hidden text-xs font-semibold sm:inline max-w-24 truncate">{user?.name}</span>
            <ChevronDown size={14} className="text-muted hidden sm:inline" />
          </button>

          {openMenu === 'profile' && (
            <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-line bg-card p-2 shadow-xl animate-fade-in">
              <div className="border-b border-line px-3 py-2.5 mb-1">
                <p className="text-sm font-semibold truncate">{user?.name}</p>
                <p className="text-xs text-muted truncate">{user?.email}</p>
              </div>
              <Link
                to="/settings"
                onClick={() => setOpenMenu(null)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-ink hover:bg-bg transition"
              >
                <Settings size={15} className="text-muted" />
                <span>Account & Settings</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setOpenMenu(null);
                  logout();
                  navigate('/login');
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-expense hover:bg-expense/10 transition cursor-pointer"
              >
                <LogOut size={15} />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onQuickAdd}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm shadow-indigo-600/25 hover:brightness-110 active:scale-[0.98] transition cursor-pointer"
        >
          <Plus size={16} />
          <span className="hidden sm:inline">Quick Add</span>
        </button>
      </div>
    </header>
  );
}
