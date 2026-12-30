import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { card, Field } from '../components/common/ui';
import { MonthlyChart, CategoryDonut } from '../components/dashboard/SpendingChart';
import { forMonth, totals, expenseByCategory, topSpendingDay } from '../utils/calculations';
import { monthKey, todayISO, monthLabel, formatDate } from '../utils/dateUtils';

const Stat = ({ label, value, tone = '' }) => <div className={card}><p className="text-sm text-muted">{label}</p><p className={`text-lg font-semibold ${tone}`}>{value}</p></div>;

export default function Reports() {
  const { transactions, fmt } = useApp();
  const [month, setMonth] = useState(monthKey(todayISO())); // <input type="month"> gives "YYYY-MM"
  const list = forMonth(transactions, month);
  const { income, expense, balance } = totals(list);
  const cats = expenseByCategory(list);
  const topDay = topSpendingDay(list);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3"><h1 className="text-xl font-semibold">Reports · {month ? monthLabel(month) : ''}</h1>
        <div className="w-44"><Field label="Month" type="month" value={month} onChange={(e) => setMonth(e.target.value)} /></div></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Income" value={fmt(income)} tone="text-income" /><Stat label="Expenses" value={fmt(expense)} tone="text-expense" />
        <Stat label="Savings" value={`${fmt(balance)} (${income ? Math.round((balance / income) * 100) : 0}%)`} />
        <Stat label="Highest spending" value={cats[0] ? `${cats[0].name} · ${fmt(cats[0].value)}` : '—'} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className={card}><h2 className="mb-3 font-semibold">Category analysis</h2><CategoryDonut data={cats} fmt={fmt} />
          <p className="mt-3 text-sm text-muted">Highest spending day: {topDay ? `${formatDate(topDay.date)} (${fmt(topDay.amount)})` : '—'}</p></section>
        <section className={card}><h2 className="mb-3 font-semibold">Income vs expense, last 6 months</h2><MonthlyChart transactions={transactions} /></section>
      </div>
    </div>
  );
}
