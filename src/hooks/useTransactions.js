import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { totals } from '../utils/calculations';

// Derived data via useMemo (not useEffect + extra state).
export function useTransactions() {
  const app = useApp();
  const sorted = useMemo(() => [...app.transactions].sort((a, b) => b.date.localeCompare(a.date)), [app.transactions]);
  const summary = useMemo(() => totals(app.transactions), [app.transactions]);
  return { ...app, sorted, summary };
}
