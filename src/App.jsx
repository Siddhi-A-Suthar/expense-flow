import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CheckCircle2, Info } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import MainLayout from './components/layout/MainLayout';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import AddTransaction from './pages/AddTransaction';
import TransactionDetails from './pages/TransactionDetails';
import CalendarPage from './pages/CalendarPage';
import Categories from './pages/Categories';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import AuthPage from './pages/AuthPage';
import NotFound from './pages/NotFound';

function RequireAuth({ children }) {
  const { user } = useApp();
  return user ? children : <Navigate to="/login" replace />;
}

function GuestOnly({ children }) {
  const { user } = useApp();
  return user ? <Navigate to="/" replace /> : children;
}

function ToastBanner() {
  const { toast } = useApp();
  if (!toast) return null;
  const isInfo = toast.tone === 'info';
  return (
    <div className="pointer-events-none fixed bottom-20 right-4 z-50 md:bottom-6 md:right-6 animate-fade-in">
      <div className="flex items-center gap-2.5 rounded-2xl border border-line bg-card/95 px-4 py-3 text-sm font-medium shadow-xl backdrop-blur-md">
        {isInfo ? <Info size={18} className="text-accent shrink-0" /> : <CheckCircle2 size={18} className="text-income shrink-0" />}
        <span>{toast.message}</span>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/login"
            element={
              <GuestOnly>
                <AuthPage initialMode="login" />
              </GuestOnly>
            }
          />
          <Route
            path="/signup"
            element={
              <GuestOnly>
                <AuthPage initialMode="signup" />
              </GuestOnly>
            }
          />
          <Route
            element={
              <RequireAuth>
                <MainLayout />
              </RequireAuth>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="transactions" element={<Transactions />} />
            <Route path="transactions/add" element={<AddTransaction />} />
            <Route path="transactions/:id" element={<TransactionDetails />} />
            <Route path="calendar" element={<CalendarPage />} />
            <Route path="categories" element={<Categories />} />
            <Route path="reports" element={<Reports />} />
            <Route path="settings" element={<Settings />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
        <ToastBanner />
      </BrowserRouter>
    </AppProvider>
  );
}
