import { useState } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { X } from 'lucide-react';
import Sidebar, { NAV } from './Sidebar';
import Header from './Header';
import TransactionForm from '../transactions/TransactionForm';
import { useApp } from '../../context/AppContext';

export default function MainLayout() {
  const [quickOpen, setQuickOpen] = useState(false);
  const { addTransaction } = useApp();

  const handleQuickSubmit = (data) => {
    addTransaction(data);
    setQuickOpen(false);
  };

  return (
    <div className="min-h-screen bg-bg text-ink">
      <Sidebar />
      <div className="md:pl-60">
        <Header onQuickAdd={() => setQuickOpen(true)} />
        <main className="mx-auto max-w-7xl p-4 pb-24 md:p-6 md:pb-8 animate-fade-in">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav
        aria-label="Mobile"
        className="fixed inset-x-3 bottom-3 z-20 flex justify-around rounded-2xl border border-line bg-card/90 py-1.5 shadow-lg backdrop-blur-md md:hidden"
      >
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            aria-label={label}
            className={({ isActive }) =>
              `rounded-xl p-2.5 transition ${isActive ? 'bg-primary/15 text-primary' : 'text-muted'}`
            }
          >
            <Icon size={20} />
          </NavLink>
        ))}
      </nav>

      {/* Quick-Add Transaction Modal */}
      {quickOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs animate-fade-in"
          onClick={() => setQuickOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-3xl border border-line bg-card p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold">Quick Add Transaction</h2>
                <p className="text-xs text-muted">Record an income or expense in seconds</p>
              </div>
              <button
                type="button"
                onClick={() => setQuickOpen(false)}
                aria-label="Close modal"
                className="grid size-8 place-items-center rounded-xl text-muted hover:bg-bg hover:text-ink cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <TransactionForm onSubmit={handleQuickSubmit} submitLabel="Save transaction" />
          </div>
        </div>
      )}
    </div>
  );
}
