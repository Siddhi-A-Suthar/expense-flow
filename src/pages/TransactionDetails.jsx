import { Link, useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { card, Button, EmptyState } from '../components/common/ui';
import { formatDate } from '../utils/dateUtils';

export default function TransactionDetails() {
  const { id } = useParams(); // route params are always strings
  const { transactions, deleteTransaction, fmt } = useApp();
  const navigate = useNavigate();
  const t = transactions.find((x) => x.id === Number(id));
  if (!t) return <div className={card}><EmptyState title="Transaction not found" action={{ to: '/transactions', label: 'Back to transactions' }} /></div>;

  const rows = [['Type', t.type], ['Category', t.category], ['Date', formatDate(t.date)], ['Description', t.description || '—']];
  return (
    <div className={`${card} mx-auto max-w-xl space-y-4`}>
      <div><p className="text-sm text-muted">{t.title}</p><p className={`text-3xl font-semibold ${t.type === 'income' ? 'text-income' : 'text-expense'}`}>{fmt(t.amount)}</p></div>
      <dl className="divide-y divide-line text-sm">{rows.map(([k, v]) => <div key={k} className="flex justify-between py-2"><dt className="text-muted">{k}</dt><dd className="capitalize">{v}</dd></div>)}</dl>
      <div className="flex gap-2">
        <Link to={`/transactions/add?edit=${t.id}`} className="rounded-lg border border-line px-3.5 py-2 text-sm font-medium hover:bg-bg">Edit</Link>
        <Button variant="danger" onClick={() => { if (window.confirm('Delete this transaction?')) { deleteTransaction(t.id); navigate('/transactions'); } }}>Delete</Button>
      </div>
    </div>
  );
}
