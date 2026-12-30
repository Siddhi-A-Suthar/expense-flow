import { useState } from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { Field, Button } from '../common/ui';
import { CATEGORIES, CATEGORY_ICONS } from '../../utils/constants';
import { todayISO } from '../../utils/dateUtils';

const blank = () => ({ title: '', amount: '', type: 'expense', category: 'Food', date: todayISO(), description: '' });

function validate(v) {
  const e = {};
  if (!v.title.trim()) e.title = 'Enter a title.';
  if (!(Number(v.amount) > 0)) e.amount = 'Enter an amount greater than 0.';
  if (!v.date) e.date = 'Choose a date.';
  return e;
}

export default function TransactionForm({ initial, onSubmit, submitLabel = 'Save transaction' }) {
  const [values, setValues] = useState(initial ? { ...initial, amount: String(initial.amount) } : blank());
  const [errors, setErrors] = useState({});
  const set = (name) => (e) => setValues((v) => ({ ...v, [name]: e.target.value }));

  const changeType = (type) => {
    setValues((v) => ({ ...v, type, category: CATEGORIES[type][0] }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length === 0) {
      onSubmit({ ...values, title: values.title.trim(), amount: Number(values.amount) });
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {/* Interactive Type Switcher */}
      <div className="grid grid-cols-2 gap-2 rounded-2xl border border-line bg-bg/60 p-1">
        <button
          type="button"
          onClick={() => changeType('expense')}
          className={`flex items-center justify-center gap-2 rounded-xl py-2 text-sm font-semibold transition cursor-pointer ${
            values.type === 'expense' ? 'bg-expense text-white shadow-sm' : 'text-muted hover:text-ink'
          }`}
        >
          <TrendingDown size={16} />
          <span>Expense</span>
        </button>
        <button
          type="button"
          onClick={() => changeType('income')}
          className={`flex items-center justify-center gap-2 rounded-xl py-2 text-sm font-semibold transition cursor-pointer ${
            values.type === 'income' ? 'bg-income text-white shadow-sm' : 'text-muted hover:text-ink'
          }`}
        >
          <TrendingUp size={16} />
          <span>Income</span>
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field label="Title" placeholder="e.g. Coffee, Monthly salary" value={values.title} onChange={set('title')} error={errors.title} />
        </div>
        <Field label="Amount" type="number" min="0" step="0.01" placeholder="0.00" value={values.amount} onChange={set('amount')} error={errors.amount} />
        <Field label="Date" type="date" value={values.date} onChange={set('date')} error={errors.date} />
      </div>

      {/* Interactive Category Chips */}
      <div>
        <span className="mb-2 block text-sm font-medium text-ink/90">Category</span>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES[values.type].map((c) => {
            const Icon = CATEGORY_ICONS[c] ?? CATEGORY_ICONS.Other;
            const selected = values.category === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setValues((v) => ({ ...v, category: c }))}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  selected
                    ? 'border-primary bg-primary/15 text-primary shadow-xs'
                    : 'border-line bg-bg/50 text-muted hover:border-primary/30 hover:text-ink'
                }`}
              >
                <Icon size={14} />
                <span>{c}</span>
              </button>
            );
          })}
        </div>
      </div>

      <Field label="Description (optional)" as="textarea" rows="2" placeholder="Add notes..." value={values.description} onChange={set('description')} />

      <div className="pt-1">
        <Button type="submit" className="w-full sm:w-auto">
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
