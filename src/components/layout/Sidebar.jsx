import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ArrowLeftRight,
  CalendarDays,
  Tags,
  BarChart3,
  Settings,
  Wallet,
  Sparkles,
} from 'lucide-react';
import { useTransactions } from '../../hooks/useTransactions';

export const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/categories', label: 'Categories', icon: Tags },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const linkCls = ({ isActive }) =>
  `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
    isActive
      ? 'bg-gradient-to-r from-blue-600/15 to-purple-600/10 text-primary font-semibold shadow-xs ring-1 ring-primary/20'
      : 'text-muted hover:bg-bg hover:text-ink'
  }`;

export default function Sidebar() {
  const { summary, fmt } = useTransactions();
  const savingsRate = summary.income ? Math.max(0, Math.round((summary.balance / summary.income) * 100)) : 0;

  return (
    <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-line bg-card/95 backdrop-blur-md p-4 md:flex">
      <div className="mb-6 flex items-center gap-2.5 px-2">
        <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-md shadow-indigo-600/25">
          <Wallet size={18} />
        </span>
        <div>
          <p className="text-base font-extrabold tracking-tight leading-none">ExpenseFlow</p>
          <p className="mt-0.5 text-[11px] font-medium text-muted">Smart Finance</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1" aria-label="Main">
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === '/'} className={linkCls}>
            <Icon size={18} className="transition-transform duration-150 group-hover:scale-110" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Live Net Balance Mini-Widget */}
      <div className="mt-4 rounded-2xl border border-line bg-gradient-to-br from-blue-600/10 via-indigo-500/5 to-purple-600/10 p-3.5">
        <div className="flex items-center justify-between text-xs font-medium text-muted">
          <span>Net Balance</span>
          <Sparkles size={13} className="text-primary" />
        </div>
        <p className="mt-1 font-mono-num text-lg font-bold tracking-tight">{fmt(summary.balance)}</p>
        <div className="mt-2.5">
          <div className="flex justify-between text-[11px] text-muted mb-1">
            <span>Savings rate</span>
            <span className="font-semibold text-ink">{savingsRate}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-bg">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500"
              style={{ width: `${Math.min(100, savingsRate)}%` }}
            />
          </div>
        </div>
      </div>
    </aside>
  );
}
