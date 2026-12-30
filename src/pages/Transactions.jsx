import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Pencil, Trash2, Plus, RotateCcw } from 'lucide-react';
import { useTransactions } from '../hooks/useTransactions';
import { card, Field, EmptyState } from '../components/common/ui';
import TransactionCard from '../components/transactions/TransactionCard';
import { CATEGORIES } from '../utils/constants';

export default function Transactions() {
  const { sorted, deleteTransaction } = useTransactions();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const category = params.get('category') ?? 'all';
  const [type, setType] = useState('all');
  const [date, setDate] = useState('');
  const [order, setOrder] = useState('latest');

  const setParam = (key) => (e) =>
    setParams((p) => {
      const n = new URLSearchParams(p);
      e.target.value && e.target.value !== 'all' ? n.set(key, e.target.value) : n.delete(key);
      return n;
    });

  const allCategories = [...new Set([...CATEGORIES.expense, ...CATEGORIES.income])];
  const visible = sorted
    .filter((t) => t.title.toLowerCase().includes(q.toLowerCase()) || t.description?.toLowerCase().includes(q.toLowerCase()))
    .filter((t) => type === 'all' || t.type === type)
    .filter((t) => category === 'all' || t.category === category)
    .filter((t) => !date || t.date === date)
    .sort((a, b) => (order === 'latest' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)));

  const hasFilters = q || category !== 'all' || type !== 'all' || date;
  const resetFilters = () => {
    setParams({});
    setType('all');
    setDate('');
  };

  const remove = (t) => {
    if (window.confirm(`Delete "${t.title}"?`)) deleteTransaction(t.id);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Transactions</h1>
          <p className="text-xs text-muted">{visible.length} entries shown</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-line bg-card p-1">
            {[
              { id: 'all', label: 'All' },
              { id: 'income', label: 'Income' },
              { id: 'expense', label: 'Expense' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setType(opt.id)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                  type === opt.id ? 'bg-primary text-white' : 'text-muted hover:text-ink'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <Link
            to="/transactions/add"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-110 transition"
          >
            <Plus size={14} />
            <span>Add</span>
          </Link>
        </div>
      </div>

      <div className={`${card} grid gap-3 sm:grid-cols-2 lg:grid-cols-4`}>
        <Field label="Search" value={q} onChange={setParam('q')} placeholder="Title or description" />
        <Field label="Category" as="select" value={category} onChange={setParam('category')}>
          <option value="all">All categories</option>
          {allCategories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </Field>
        <Field label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <Field label="Sort" as="select" value={order} onChange={(e) => setOrder(e.target.value)}>
          <option value="latest">Latest first</option>
          <option value="oldest">Oldest first</option>
        </Field>
      </div>

      {hasFilters && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-card px-3 py-1.5 text-xs font-semibold text-muted hover:text-ink transition cursor-pointer"
          >
            <RotateCcw size={13} />
            <span>Reset filters</span>
          </button>
        </div>
      )}

      <div className={card}>
        {visible.length ? (
          <ul className="divide-y divide-line">
            {visible.map((t) => (
              <TransactionCard
                key={t.id}
                t={t}
                actions={
                  <span className="flex gap-1">
                    <Link
                      to={`/transactions/add?edit=${t.id}`}
                      aria-label={`Edit ${t.title}`}
                      className="rounded-xl p-1.5 text-muted hover:bg-card hover:text-ink transition"
                    >
                      <Pencil size={16} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => remove(t)}
                      aria-label={`Delete ${t.title}`}
                      className="rounded-xl p-1.5 text-muted hover:bg-expense/10 hover:text-expense transition cursor-pointer"
                    >
                      <Trash2 size={16} />
                    </button>
                  </span>
                }
              />
            ))}
          </ul>
        ) : (
          <EmptyState title="No transactions match" hint="Try clearing a filter or adding a new entry." />
        )}
      </div>
    </div>
  );
}
