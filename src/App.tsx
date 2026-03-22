import { useEffect } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { useAuthStore } from './store/useAuthStore';
import { LoginScreen } from './components/auth/LoginScreen';
import { Layout } from './components/layout/Layout';
import { ToastProvider } from './context/ToastContext';
import { Dashboard } from './pages/Dashboard';
import { Income } from './pages/Income';
import { Expense } from './pages/Expense';
import { Summary } from './pages/Summary';
import { Charts } from './pages/Charts';
import { Savings } from './pages/Savings';
import { History } from './pages/History';
import { Settings } from './pages/Settings';

function AppRoutes() {
  const { isAuthenticated, initAuth } = useAuthStore();

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  return (
    <Layout>
      <Routes>
        <Route path="/"        element={<Dashboard />} />
        <Route path="/income"  element={<Income />} />
        <Route path="/expense" element={<Expense />} />
        <Route path="/summary" element={<Summary />} />
        <Route path="/charts"  element={<Charts />} />
        <Route path="/savings" element={<Savings />} />
        <Route path="/history" element={<History />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </Layout>
  );
}

export function App() {
  return (
    <HashRouter>
      <ToastProvider>
        <AppRoutes />
      </ToastProvider>
    </HashRouter>
  );
}
