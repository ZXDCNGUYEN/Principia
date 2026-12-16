import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { AuthProvider } from './auth/AuthContext';
import { ToastProvider } from './components/Toasts';
import { I18nProvider } from './i18n/core';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <I18nProvider>
    <ToastProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </ToastProvider>
  </I18nProvider>
);
