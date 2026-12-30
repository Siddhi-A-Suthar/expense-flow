import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { card } from '../components/common/ui';
import { CATEGORIES, CATEGORY_ICONS } from '../utils/constants';
import { expenseByCategory, sumByType } from '../utils/calculations';

export default function Categories() {
  const { transactions, fmt } = useApp();
  const spend = Object.fromEntries(expenseByCategory(transactions).map((c) => [c.name, c.value]));
  const totalExpense = sumByType(transactions, 'expense');

  const Group = ({ title, names, showSpend }) => (
    <section className={card}>
      <h2 className="mb-4 font-bold">{title}</h2>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {names.map((name) => {
          const Icon = CATEGORY_ICONS[name];
          const value = spend[name] ?? 0;
          const pct = totalExpense ? Math.round((value / totalExpense) * 100) : 0;
          return (
            <li key={name}>
              <Link
                to={`/transactions?category=${encodeURIComponent(name)}`}
                className="group block rounded-2xl border border-line bg-bg/40 p-3.5 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:bg-card hover:shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary transition-transform group-hover:scale-110">
                    <Icon size={18} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{name}</p>
                    {showSpend && <p className="font-mono-num text-xs text-muted">{fmt(value)}</p>}
                  </div>
                  {showSpend && <span className="font-mono-num text-xs font-bold text-primary">{pct}%</span>}
                </div>
                {showSpend && (
                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-bg">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold tracking-tight">Categories</h1>
      <Group title="Expense categories" names={CATEGORIES.expense} showSpend />
      <Group title="Income categories" names={CATEGORIES.income} />
    </div>
  );
}
