import { Link } from 'react-router-dom';
import { Eye } from 'lucide-react';
import { CATEGORY_ICONS } from '../../utils/constants';
import { formatDate } from '../../utils/dateUtils';
import { useApp } from '../../context/AppContext';

export default function TransactionCard({ t, actions }) {
  const { fmt } = useApp();
  const Icon = CATEGORY_ICONS[t.category] ?? CATEGORY_ICONS.Other;
  const isIncome = t.type === 'income';
  return (
    <li className="group flex items-center gap-3 rounded-xl px-2 py-3 transition-colors hover:bg-bg/60">
      <span
        className={`grid size-10 shrink-0 place-items-center rounded-xl transition-transform duration-150 group-hover:scale-105 ${
          isIncome ? 'bg-income/12 text-income' : 'bg-expense/12 text-expense'
        }`}
      >
        <Icon size={18} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{t.title}</p>
        <p className="truncate text-xs text-muted">
          {t.category} · {formatDate(t.date)}
        </p>
      </div>
      <p className={`font-mono-num text-sm font-bold ${isIncome ? 'text-income' : 'text-expense'}`}>
        {isIncome ? '+' : '-'}
        {fmt(t.amount)}
      </p>
      {actions ?? (
        <Link
          to={`/transactions/${t.id}`}
          aria-label={`View ${t.title}`}
          className="rounded-xl p-1.5 text-muted hover:bg-card hover:text-ink transition"
        >
          <Eye size={16} />
        </Link>
      )}
    </li>
  );
}
