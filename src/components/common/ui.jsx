import { Link } from 'react-router-dom';

export const card =
  'bg-card border border-line/80 rounded-2xl shadow-sm p-5 transition-all duration-200 hover:shadow-md';

const variants = {
  primary:
    'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-sm shadow-indigo-600/25 hover:brightness-110 active:scale-[0.98]',
  outline:
    'border border-line bg-card hover:bg-bg hover:border-primary/40 active:scale-[0.98]',
  danger:
    'bg-expense text-white shadow-sm shadow-expense/20 hover:brightness-110 active:scale-[0.98]',
  ghost:
    'hover:bg-bg text-muted hover:text-ink active:scale-[0.98]',
};

export function Button({ variant = 'primary', className = '', ...p }) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-150 cursor-pointer ${variants[variant]} ${className}`}
      {...p}
    />
  );
}

export function Field({ label, error, as: As = 'input', children, className = '', ...p }) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block font-medium text-ink/90">{label}</span>
      <As
        className={`w-full rounded-xl border bg-bg/50 px-3.5 py-2.5 text-sm outline-none transition focus:bg-card focus:ring-4 focus:ring-primary/15 ${
          error ? 'border-expense focus:border-expense' : 'border-line focus:border-primary'
        } ${className}`}
        {...p}
      >
        {children}
      </As>
      {error && <span className="mt-1 block text-xs text-expense">{error}</span>}
    </label>
  );
}

export function EmptyState({ title, hint, action }) {
  return (
    <div className="py-10 text-center text-sm">
      <p className="font-semibold text-ink">{title}</p>
      {hint && <p className="mt-1 text-muted">{hint}</p>}
      {action && (
        <Link
          to={action.to}
          className="mt-3 inline-flex items-center gap-1 rounded-xl bg-primary/10 px-3.5 py-1.5 font-semibold text-primary hover:bg-primary/20 transition"
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}
