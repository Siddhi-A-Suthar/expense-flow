import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { load, save } from '../utils/storage';
import { demoTransactions, CURRENCIES } from '../utils/constants';
import { todayISO } from '../utils/dateUtils';
import { apiRequest, getToken, setToken } from '../utils/api';

const AppContext = createContext(null);

const DEMO_USER = {
  id: 'demo-user',
  name: 'Siddhi',
  email: 'demo@expenseflow.app',
  avatarColor: 'from-blue-600 to-purple-600',
  isDemo: true,
};

const demoTxKey = 'ef_transactions_demo-user';

function loadDemoTransactions() {
  const stored = load(demoTxKey, null);
  if (Array.isArray(stored)) return stored;
  const legacy = load('ef_transactions', null);
  return Array.isArray(legacy) ? legacy : demoTransactions();
}

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => load('ef_session', null));
  const [transactions, setTransactions] = useState(() => {
    const session = load('ef_session', null);
    return session?.isDemo ? loadDemoTransactions() : [];
  });
  const [theme, setTheme] = useState(() => load('ef_theme', 'light'));
  const [currency, setCurrency] = useState(() => load('ef_currency', 'INR'));
  const [selectedDate, setSelectedDate] = useState(todayISO());
  const [toast, setToast] = useState(null);
  const [backendStatus, setBackendStatus] = useState({
    checked: false,
    online: false,
    supabaseConnected: false,
  });

  const showToast = useCallback((message, tone = 'success') => {
    const id = Date.now();
    setToast({ id, message, tone });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3200);
  }, []);

  // Check Node.js + Supabase health
  useEffect(() => {
    apiRequest('/api/health')
      .then((res) =>
        setBackendStatus({
          checked: true,
          online: Boolean(res.ok),
          supabaseConnected: Boolean(res.supabaseConnected),
        })
      )
      .catch(() =>
        setBackendStatus({ checked: true, online: false, supabaseConnected: false })
      );
  }, []);

  // Fetch transactions from Supabase via Node.js when authenticated
  useEffect(() => {
    if (!user || user.isDemo || !getToken()) return;
    apiRequest('/api/transactions')
      .then((res) => setTransactions(res.transactions || []))
      .catch((err) => showToast(err.message, 'info'));
  }, [user, showToast]);

  // Persist demo transactions locally
  useEffect(() => {
    if (user?.isDemo) save(demoTxKey, transactions);
  }, [transactions, user]);

  useEffect(() => {
    save('ef_theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => save('ef_currency', currency), [currency]);

  const login = async ({ email, password }) => {
    const cleanEmail = email.trim().toLowerCase();

    if (cleanEmail === DEMO_USER.email && password === 'demo1234') {
      loginDemo();
      return { ok: true };
    }

    try {
      const { user: apiUser, token } = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: cleanEmail, password }),
      });

      setToken(token);
      save('ef_session', apiUser);
      setUser(apiUser);

      showToast(`Welcome back, ${apiUser.name}!`);

      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  };

  const loginDemo = () => {
    setToken(null);
    save('ef_session', DEMO_USER);
    setUser(DEMO_USER);
    setTransactions(loadDemoTransactions());
    showToast('Signed in with Demo Account (local mode)');
  };

  const signup = async ({
    name,
    email,
    password,
    includeDemoData = false,
  }) => {
    try {
      const { user: apiUser, token } = await apiRequest('/api/auth/signup', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
          sampleTransactions: includeDemoData ? demoTransactions() : [],
        }),
      });

      setToken(token);
      save('ef_session', apiUser);
      setUser(apiUser);

      showToast(`Account created! Welcome, ${apiUser.name}.`);

      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  };

  const logout = () => {
    setToken(null);
    localStorage.removeItem('ef_session');
    setUser(null);
    setTransactions([]);
    showToast('Signed out successfully', 'info');
  };

  const updateProfile = async ({ name }) => {
    if (!user) return;
    const cleanName = name.trim();
    if (!cleanName) return;
    if (user.isDemo) {
      const updated = { ...user, name: cleanName };
      save('ef_session', updated);
      setUser(updated);
      showToast('Profile updated');
      return;
    }
    try {
      const { user: updated } = await apiRequest('/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({ name: cleanName }),
      });
      save('ef_session', updated);
      setUser(updated);
      showToast('Profile updated');
    } catch (err) {
      showToast(err.message, 'info');
    }
  };

  const addTransaction = async (data) => {
    if (user?.isDemo) {
      setTransactions((prev) => [{ ...data, id: Date.now(), createdAt: new Date().toISOString() }, ...prev]);
      showToast(`${data.type === 'income' ? 'Income' : 'Expense'} added`);
      return;
    }
    try {
      const { transaction } = await apiRequest('/api/transactions', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      setTransactions((prev) => [transaction, ...prev]);
      showToast(`${data.type === 'income' ? 'Income' : 'Expense'} saved to Supabase`);
    } catch (err) {
      showToast(err.message, 'info');
    }
  };

  const updateTransaction = async (id, data) => {
    if (user?.isDemo) {
      setTransactions((prev) => prev.map((t) => (t.id === id ? { ...t, ...data } : t)));
      showToast('Transaction updated');
      return;
    }
    try {
      const { transaction } = await apiRequest(`/api/transactions/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
      setTransactions((prev) => prev.map((t) => (t.id === id ? transaction : t)));
      showToast('Transaction updated');
    } catch (err) {
      showToast(err.message, 'info');
    }
  };

  const deleteTransaction = async (id) => {
    if (user?.isDemo) {
      setTransactions((prev) => prev.filter((t) => t.id !== id));
      showToast('Transaction deleted', 'info');
      return;
    }
    try {
      await apiRequest(`/api/transactions/${id}`, { method: 'DELETE' });
      setTransactions((prev) => prev.filter((t) => t.id !== id));
      showToast('Transaction deleted', 'info');
    } catch (err) {
      showToast(err.message, 'info');
    }
  };

  const clearAll = async () => {
    if (user?.isDemo) {
      setTransactions([]);
      showToast('All transactions cleared', 'info');
      return;
    }
    try {
      await apiRequest('/api/transactions', { method: 'DELETE' });
      setTransactions([]);
      showToast('All transactions cleared', 'info');
    } catch (err) {
      showToast(err.message, 'info');
    }
  };

  const fmt = useCallback(
    (n) => new Intl.NumberFormat(CURRENCIES[currency], { style: 'currency', currency, maximumFractionDigits: 0 }).format(n),
    [currency]
  );

  const value = {
    user,
    login,
    loginDemo,
    signup,
    logout,
    updateProfile,
    transactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    clearAll,
    selectedDate,
    setSelectedDate,
    theme,
    setTheme,
    currency,
    setCurrency,
    fmt,
    toast,
    showToast,
    backendStatus,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
};
