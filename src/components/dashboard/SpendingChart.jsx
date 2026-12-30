import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { forMonth, totals } from '../../utils/calculations';
import { pad, monthLabel } from '../../utils/dateUtils';
import { EmptyState } from '../common/ui';
import { useApp } from '../../context/AppContext';

const COLORS = ['#4F46E5', '#9333EA', '#2563EB', '#A855F7', '#06B6D4', '#EC4899', '#F59E0B', '#F43F5E', '#94A3B8'];

// Interactive 6-month income vs expense chart with hover tooltip
export function MonthlyChart({ transactions }) {
  const { fmt } = useApp();
  const [hovered, setHovered] = useState(null);
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    const key = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
    return { key, ...totals(forMonth(transactions, key)) };
  });
  const max = Math.max(...months.flatMap((m) => [m.income, m.expense]), 1);

  return (
    <div>
      <div className="relative flex h-48 items-end gap-2 sm:gap-3 pt-6">
        {months.map((m, idx) => {
          const isHovered = hovered === idx;
          const inPct = Math.max(m.income ? 6 : 0, (m.income / max) * 100);
          const outPct = Math.max(m.expense ? 6 : 0, (m.expense / max) * 100);
          return (
            <div
              key={m.key}
              onMouseEnter={() => setHovered(idx)}
              onMouseLeave={() => setHovered(null)}
              className={`relative flex h-full flex-1 items-end justify-center gap-1.5 rounded-xl px-1 transition-colors cursor-pointer ${
                isHovered ? 'bg-bg/80' : ''
              }`}
            >
              {isHovered && (
                <div className="pointer-events-none absolute -top-2 left-1/2 z-10 w-40 -translate-x-1/2 -translate-y-full rounded-xl border border-line bg-card p-2.5 text-xs shadow-xl animate-fade-in">
                  <p className="font-semibold text-ink">{monthLabel(m.key)}</p>
                  <p className="mt-1 flex justify-between text-blue-600 dark:text-blue-400">
                    <span>In</span>
                    <span className="font-mono-num font-semibold">{fmt(m.income)}</span>
                  </p>
                  <p className="flex justify-between text-purple-600 dark:text-purple-400">
                    <span>Out</span>
                    <span className="font-mono-num font-semibold">{fmt(m.expense)}</span>
                  </p>
                </div>
              )}
              <div
                className="w-full max-w-5 rounded-t-lg bg-gradient-to-t from-blue-600 to-blue-400 transition-all duration-300"
                style={{ height: `${inPct}%`, opacity: hovered !== null && !isHovered ? 0.45 : 1 }}
              />
              <div
                className="w-full max-w-5 rounded-t-lg bg-gradient-to-t from-purple-600 to-purple-400 transition-all duration-300"
                style={{ height: `${outPct}%`, opacity: hovered !== null && !isHovered ? 0.45 : 1 }}
              />
            </div>
          );
        })}
      </div>

      <div className="mt-2 flex gap-2 sm:gap-3 text-xs font-medium text-muted">
        {months.map((m, idx) => (
          <span
            key={m.key}
            className={`flex-1 text-center transition-colors ${hovered === idx ? 'text-ink font-semibold' : ''}`}
          >
            {monthLabel(m.key).slice(0, 3)}
          </span>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-muted">
        <p className="flex gap-4">
          <span className="inline-flex items-center gap-1.5">
            <i className="inline-block size-2.5 rounded-full bg-blue-500" />
            Income
          </span>
          <span className="inline-flex items-center gap-1.5">
            <i className="inline-block size-2.5 rounded-full bg-purple-500" />
            Expense
          </span>
        </p>
        <span className="hidden sm:inline text-[11px]">Hover bars for details</span>
      </div>
    </div>
  );
}

// Interactive Donut: hover a category to inspect it in the center; click to filter transactions.
export function CategoryDonut({ data, fmt }) {
  const [activeIdx, setActiveIdx] = useState(null);
  const navigate = useNavigate();
  const total = data.reduce((a, d) => a + d.value, 0);
  if (!total) return <EmptyState title="No expenses yet" hint="Add an expense to see where your money goes." />;

  let acc = 0;
  const stops = data
    .map((d, i) => {
      const from = (acc / total) * 100;
      acc += d.value;
      return `${COLORS[i % COLORS.length]} ${from}% ${(acc / total) * 100}%`;
    })
    .join(',');

  const active = activeIdx !== null ? data[activeIdx] : null;

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative grid size-40 shrink-0 place-items-center">
        <div
          className="size-40 rounded-full transition-transform duration-300 hover:scale-105"
          style={{
            background: `conic-gradient(${stops})`,
            mask: 'radial-gradient(circle, transparent 58%, #000 59%)',
            WebkitMask: 'radial-gradient(circle, transparent 58%, #000 59%)',
          }}
          role="img"
          aria-label="Spending by category"
        />
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          <span className="text-[11px] font-medium text-muted truncate max-w-24">
            {active ? active.name : 'Total Spend'}
          </span>
          <span className="font-mono-num text-sm font-bold text-ink">
            {fmt(active ? active.value : total)}
          </span>
          {active && (
            <span className="text-[10px] font-semibold text-primary">
              {Math.round((active.value / total) * 100)}%
            </span>
          )}
        </div>
      </div>

      <ul className="w-full space-y-1 text-sm">
        {data.map((d, i) => {
          const isActive = activeIdx === i;
          return (
            <li key={d.name}>
              <button
                type="button"
                onMouseEnter={() => setActiveIdx(i)}
                onMouseLeave={() => setActiveIdx(null)}
                onClick={() => navigate(`/transactions?category=${encodeURIComponent(d.name)}`)}
                className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-left transition cursor-pointer ${
                  isActive ? 'bg-bg shadow-xs' : 'hover:bg-bg/60'
                }`}
              >
                <i className="size-2.5 shrink-0 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                <span className="flex-1 truncate font-medium">{d.name}</span>
                <span className="text-xs text-muted">{Math.round((d.value / total) * 100)}%</span>
                <span className="w-20 text-right font-mono-num text-xs font-semibold">{fmt(d.value)}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
