import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Wallet, TrendingUp, TrendingDown, PiggyBank, Plus, ArrowUpRight, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTransactions } from '../hooks/useTransactions';
import { card, EmptyState } from '../components/common/ui';
import SummaryCard from '../components/dashboard/SummaryCard';
import { MonthlyChart, CategoryDonut } from '../components/dashboard/SpendingChart';
import Calendar from '../components/calendar/Calendar';
import TransactionCard from '../components/transactions/TransactionCard';
import { expenseByCategory, totals, forMonth } from '../utils/calculations';
import { monthKey, todayISO } from '../utils/dateUtils';

function getGreeting() {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good morning';
  if (hr < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function Dashboard() {
  const { user } = useApp();
  const { transactions, fmt, selectedDate, setSelectedDate } = useTransactions();
  const [period, setPeriod] = useState('all'); // 'all' | 'month' | '3m'
  const navigate = useNavigate();

  const filtered = useMemo(() => {
    if (period === 'month') return forMonth(transactions, monthKey(todayISO()));
    if (period === '3m') {
      const cutoff = new Date();
      cutoff.setMonth(cutoff.getMonth() - 3);
      const iso = cutoff.toISOString().slice(0, 10);
      return transactions.filter((t) => t.date >= iso);
    }
    return transactions;
  }, [transactions, period]);

  const summary = useMemo(() => totals(filtered), [filtered]);
  const sortedFiltered = useMemo(
    () => [...filtered].sort((a, b) => b.date.localeCompare(a.date)),
    [filtered]
  );

  const rate = summary.income ? Math.max(0, Math.round((summary.balance / summary.income) * 100)) : 0;
  const pickDate = (iso) => {
    setSelectedDate(iso);
    navigate('/calendar');
  };

  return (
    <div className="space-y-5">
      {/* Creative Greeting & Timeframe Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-blue-600/10 via-card to-purple-600/10 p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <Sparkles size={13} />
              <span>Financial Overview</span>
            </div>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight">
              {getGreeting()}, {user?.name?.split(' ')[0] || 'there'}
            </h1>
            <p className="mt-0.5 text-sm text-muted">
              {sortedFiltered.length
                ? `Tracking ${sortedFiltered.length} transactions in this view.`
                : 'Add your first transaction to bring your dashboard to life.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-line bg-card/80 p-1">
              {[
                { id: 'month', label: 'This Month' },
                { id: '3m', label: '3 Months' },
                { id: 'all', label: 'All Time' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPeriod(opt.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    period === opt.id ? 'bg-primary text-white shadow-xs' : 'text-muted hover:text-ink'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <Link
              to="/transactions/add"
              className="inline-flex items-center gap-1.5 rounded-xl bg-card border border-line px-3.5 py-2 text-xs font-semibold hover:border-primary/40 hover:text-primary transition"
            >
              <Plus size={14} />
              <span>New Entry</span>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Balance"
          value={fmt(summary.balance)}
          icon={Wallet}
          tone="text-primary"
          badgeBg="bg-primary/10"
          note={summary.balance >= 0 ? 'Positive cashflow' : 'Deficit'}
        />
        <SummaryCard
          title="Total Income"
          value={fmt(summary.income)}
          icon={TrendingUp}
          tone="text-income"
          badgeBg="bg-income/10"
          note="Total inflows"
        />
        <SummaryCard
          title="Total Expenses"
          value={fmt(summary.expense)}
          icon={TrendingDown}
          tone="text-expense"
          badgeBg="bg-expense/10"
          note="Total outflows"
        />
        <SummaryCard
          title="Savings Rate"
          value={`${rate}%`}
          icon={PiggyBank}
          tone="text-accent"
          badgeBg="bg-accent/10"
          progress={rate}
        />
      </div>

      {/* Main Analytics Grid */}
      <div className="grid gap-4 lg:grid-cols-3">
        <section className={`${card} lg:col-span-2`}>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-bold">Income vs Expense</h2>
            <Link to="/reports" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
              Full report <ArrowUpRight size={13} />
            </Link>
          </div>
          <MonthlyChart transactions={transactions} />
        </section>

        <section className={card}>
          <Calendar mode="compact" transactions={transactions} selectedDate={selectedDate} onSelect={pickDate} fmt={fmt} />
          <Link to="/calendar" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
            View full calendar <ArrowUpRight size={13} />
          </Link>
        </section>

        <section className={`${card} lg:col-span-2`}>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-bold">Recent Transactions</h2>
            <Link to="/transactions" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
              View all <ArrowUpRight size={13} />
            </Link>
          </div>
          {sortedFiltered.length ? (
            <ul className="divide-y divide-line">
              {sortedFiltered.slice(0, 5).map((t) => (
                <TransactionCard key={t.id} t={t} />
              ))}
            </ul>
          ) : (
            <EmptyState
              title="No transactions in this period"
              action={{ to: '/transactions/add', label: 'Add a transaction' }}
            />
          )}
        </section>

        <section className={card}>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-bold">Spending by Category</h2>
            <Link to="/categories" className="text-xs font-semibold text-primary hover:underline">
              All
            </Link>
          </div>
          <CategoryDonut data={expenseByCategory(filtered)} fmt={fmt} />
        </section>
      </div>
    </div>
  );
} 