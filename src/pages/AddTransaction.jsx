import { useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { card } from '../components/common/ui';
import TransactionForm from '../components/transactions/TransactionForm';

// Same page for add (/transactions/add) and edit (/transactions/add?edit=ID)
export default function AddTransaction() {
  const { transactions, addTransaction, updateTransaction } = useApp();
  const navigate = useNavigate();
  const editId = Number(useSearchParams()[0].get('edit'));
  const existing = editId ? transactions.find((t) => t.id === editId) : undefined;

  const handleSubmit = (data) => {
    existing ? updateTransaction(existing.id, data) : addTransaction(data);
    navigate('/transactions');
  };
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-xl font-semibold">{existing ? 'Edit transaction' : 'Add transaction'}</h1>
      <div className={card}><TransactionForm key={existing?.id ?? 'new'} initial={existing} onSubmit={handleSubmit} submitLabel={existing ? 'Save changes' : 'Add transaction'} /></div>
    </div>
  );
}
