import { useState } from 'react';
import { useTransactions } from '../hooks/useTransactions';
import { card, EmptyState } from '../components/common/ui';
import Calendar from '../components/calendar/Calendar';
import TransactionCard from '../components/transactions/TransactionCard';
import { forDate, forMonth, totals, topSpendingDay } from '../utils/calculations';
import { monthKey, formatDate } from '../utils/dateUtils';

const Stat = ({ label, value, tone = '' }) => <div className="rounded-lg bg-bg p-3"><p className="text-xs text-muted">{label}</p><p className={`font-semibold ${tone}`}>{value}</p></div>;

export default function CalendarPage() {
  const { transactions, selectedDate, setSelectedDate, fmt } = useTransactions();
  const [month, setMonth] = useState(monthKey(selectedDate)); // month being viewed
  const dayList = forDate(transactions, selectedDate);
  const day = totals(dayList);
  const monthList = forMonth(transactions, month);
  const m = totals(monthList);
  const top = topSpendingDay(monthList);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Calendar</h1>
      <div className="grid gap-4 lg:grid-cols-3">
        <section className={`${card} lg:col-span-2`}>
          <Calendar mode="full" transactions={transactions} selectedDate={selectedDate} onSelect={setSelectedDate} onViewChange={setMonth} fmt={fmt} />
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            <Stat label="Month income" value={fmt(m.income)} tone="text-income" />
            <Stat label="Month expenses" value={fmt(m.expense)} tone="text-expense" />
            <Stat label="Highest spending day" value={top ? `${formatDate(top.date)} · ${fmt(top.amount)}` : '—'} />
          </div>
        </section>
        <section className={card}>
          <h2 className="font-semibold">{formatDate(selectedDate)}</h2>
          <div className="my-3 grid grid-cols-3 gap-2 text-center">
            <Stat label="Income" value={fmt(day.income)} tone="text-income" /><Stat label="Expense" value={fmt(day.expense)} tone="text-expense" /><Stat label="Balance" value={fmt(day.balance)} />
          </div>
          {dayList.length ? <ul className="divide-y divide-line">{dayList.map((t) => <TransactionCard key={t.id} t={t} />)}</ul>
            : <EmptyState title="Nothing on this day" action={{ to: '/transactions/add', label: 'Add a transaction' }} />}
        </section>
      </div>
    </div>
  );
}
