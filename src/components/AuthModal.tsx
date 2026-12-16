import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  AtSign,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Sparkles,
  Smile,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import { useAuth, type AuthMode } from '../auth/AuthContext';
import { apiRequest, authErrorMessage, friendlyName, passwordStrength } from '../auth/api';
import { useI18n } from '../i18n/core';
import { Mascot } from './Mascot';
import { useToast } from './Toasts';
import { onAiUsageChange, readAiUsage, resetAiUsage } from '../utils/aiUsage';

/* ------------------------------------------------------------------ */
/* Google Identity Services (only when GOOGLE_CLIENT_ID is configured) */
/* ------------------------------------------------------------------ */

interface GoogleIdApi {
  accounts: {
    id: {
      initialize: (cfg: { client_id: string; callback: (r: { credential: string }) => void }) => void;
      renderButton: (el: HTMLElement, opts: Record<string, unknown>) => void;
    };
  };
}

declare global {
  interface Window {
    google?: GoogleIdApi;
  }
}

let gsiPromise: Promise<void> | null = null;
function loadGsi(): Promise<void> {
  if (window.google?.accounts?.id) return Promise.resolve();
  if (!gsiPromise) {
    gsiPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => {
        gsiPromise = null;
        reject(new Error('gsi'));
      };
      document.head.appendChild(script);
    });
  }
  return gsiPromise;
}

const GoogleButton: React.FC<{ clientId: string; onCredential: (c: string) => void }> = ({ clientId, onCredential }) => {
  const ref = useRef<HTMLDivElement>(null);
  const { lang } = useI18n();
  const cbRef = useRef(onCredential);
  cbRef.current = onCredential;

  useEffect(() => {
    let cancelled = false;
    loadGsi()
      .then(() => {
        if (cancelled || !ref.current || !window.google) return;
        window.google.accounts.id.initialize({ client_id: clientId, callback: (r) => cbRef.current(r.credential) });
        window.google.accounts.id.renderButton(ref.current, {
          theme: 'outline',
          size: 'large',
          shape: 'pill',
          text: 'continue_with',
          width: Math.min(400, ref.current.offsetWidth || 360),
          locale: lang === 'zh' ? 'zh_CN' : lang,
        });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [clientId, lang]);

  return <div ref={ref} className="flex min-h-[44px] w-full justify-center" />;
};

/* ------------------------------------------------------------------ */
/* Form primitives styled after the requested login card               */
/* ------------------------------------------------------------------ */

const FieldLabel: React.FC<{ htmlFor: string; children: React.ReactNode; aside?: React.ReactNode }> = ({
  htmlFor,
  children,
  aside,
}) => (
  <div className="mb-2 flex items-end justify-between gap-3">
    <label htmlFor={htmlFor} className="text-sm font-semibold text-slate-900">
      {children}
    </label>
    {aside}
  </div>
);

interface TextFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon: React.ComponentType<{ className?: string }>;
  trailing?: React.ReactNode;
  invalid?: boolean;
}

const TextField = React.forwardRef<HTMLInputElement, TextFieldProps>(
  ({ icon: Icon, trailing, invalid, className = '', ...rest }, ref) => (
    <div
      className={`flex h-12 items-center gap-3 rounded-xl border bg-slate-50 px-4 transition-colors focus-within:bg-white ${
        invalid ? 'border-red-300 focus-within:border-red-400' : 'border-slate-200 focus-within:border-blue-500'
      } ${className}`}
    >
      <Icon className="h-5 w-5 shrink-0 text-slate-600" aria-hidden="true" />
      <input
        ref={ref}
        {...rest}
        aria-invalid={invalid || undefined}
        className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-slate-900 placeholder:text-slate-400 focus:outline-none"
      />
      {trailing}
    </div>
  )
);
TextField.displayName = 'TextField';

const PasswordField: React.FC<
  Omit<TextFieldProps, 'icon' | 'type' | 'trailing'> & { showLabel: string; hideLabel: string }
> = ({ showLabel, hideLabel, ...rest }) => {
  const [visible, setVisible] = useState(false);
  return (
    <TextField
      {...rest}
      icon={Lock}
      type={visible ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? hideLabel : showLabel}
          className="rounded-full p-1 text-slate-600 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          {visible ? <EyeOff className="h-5 w-5" aria-hidden="true" /> : <Eye className="h-5 w-5" aria-hidden="true" />}
        </button>
      }
    />
  );
};

const PrimaryButton: React.FC<{
  busy: boolean;
  disabled?: boolean;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  type?: 'submit' | 'button';
  onClick?: () => void;
}> = ({ busy, disabled, icon: Icon, children, type = 'submit', onClick }) => (
  <button
    type={type}
    onClick={onClick}
    disabled={busy || disabled}
    className="relative inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-xl bg-blue-600 text-[15px] font-bold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/30"
  >
    {busy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Icon className="h-5 w-5" aria-hidden="true" />}
    <span>{children}</span>
  </button>
);

const StrengthMeter: React.FC<{ password: string }> = ({ password }) => {
  const { t } = useI18n();
  const score = passwordStrength(password);
  if (!password) return <p className="mt-2 text-xs text-slate-500">{t('auth.pwRules')}</p>;
  const labels = [t('auth.strengthWeak'), t('auth.strengthWeak'), t('auth.strengthFair'), t('auth.strengthGood'), t('auth.strengthStrong')];
  const colors = ['#DC3C3D', '#DC3C3D', '#F18A59', 'var(--color-blue-500)', '#0AAC23'];
  return (
    <div className="mt-2 space-y-1.5" aria-live="polite">
      <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className="h-1.5 rounded-full transition-colors"
            style={{ backgroundColor: i <= Math.max(1, score) ? colors[score] : 'var(--color-slate-200)' }}
          />
        ))}
      </div>
      <p className="text-xs text-slate-500">
        {t('auth.strength', { level: labels[score] })} · {t('auth.pwRules')}
      </p>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Illustrated side panel                                              */
/* ------------------------------------------------------------------ */

const GoogleGlyph: React.FC = () => (
  <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
    <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
    <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
  </svg>
);

/* ------------------------------------------------------------------ */
/* AI usage tab                                                        */
/* ------------------------------------------------------------------ */

const AiUsagePanel: React.FC = () => {
  const { t, formatNumber } = useI18n();
  const [usage, setUsage] = useState(readAiUsage);
  const [status, setStatus] = useState<'checking' | 'ready' | 'offline'>('checking');

  useEffect(() => onAiUsageChange(() => setUsage(readAiUsage())), []);
  useEffect(() => {
    let cancelled = false;
    fetch('/api/health')
      .then((r) => r.json())
      .then((d: { hasApiKey?: boolean }) => !cancelled && setStatus(d.hasApiKey ? 'ready' : 'offline'))
      .catch(() => !cancelled && setStatus('offline'));
    return () => {
      cancelled = true;
    };
  }, []);

  const statusLabel = status === 'ready' ? t('auth.usageReady') : status === 'offline' ? t('auth.usageOffline') : t('auth.usageChecking');
  const statusColor = status === 'ready' ? 'bg-emerald-500' : status === 'offline' ? 'bg-amber-500' : 'bg-slate-400';

  return (
    <div className="mt-5 space-y-4">
      <p className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm leading-relaxed text-slate-700">{t('auth.usageIntro')}</p>
      <div className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3">
        <span className="text-sm font-medium text-slate-600">{t('auth.usageStatus')}</span>
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900">
          <span className={`h-2.5 w-2.5 rounded-full ${statusColor}`} aria-hidden="true" />
          {statusLabel}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: t('auth.usageToday'), value: usage.today },
          { label: t('auth.usageTotal'), value: usage.total },
          { label: t('auth.usageHints'), value: usage.step },
          { label: t('auth.usageGenerated'), value: usage.generate },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <div className="font-mono text-2xl font-semibold tabular-nums text-slate-950">{formatNumber(item.value)}</div>
            <div className="mt-0.5 text-xs leading-snug text-slate-500">{item.label}</div>
          </div>
        ))}
      </div>
      <p className="text-xs leading-relaxed text-slate-500">{t('auth.usageNote')}</p>
      <button
        type="button"
        onClick={resetAiUsage}
        className="text-sm font-semibold text-blue-600 hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      >
        {t('auth.usageReset')}
      </button>
    </div>
  );
};

const RecoveryCodeStep: React.FC<{ code: string; username: string; isReset: boolean; onDone: () => void }> = ({
  code,
  username,
  isReset,
  onDone,
}) => {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const download = () => {
    const blob = new Blob([`Principia recovery code\nUsername: ${username}\nCode: ${code}\n`], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `principia-recovery-${username}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
        <KeyRound className="h-7 w-7" aria-hidden="true" />
      </div>
      <div className="space-y-2">
        <h2 className="font-sans text-3xl font-extrabold tracking-tight text-slate-900">{t('auth.recoveryTitle')}</h2>
        <p className="text-[15px] leading-relaxed text-slate-600">{isReset ? t('auth.recoveryNewDesc') : t('auth.recoveryDesc')}</p>
      </div>
      <div className="rounded-2xl border-2 border-dashed border-blue-500/50 bg-slate-50 px-5 py-5 text-center">
        <code className="select-all font-mono text-2xl font-semibold tracking-[0.12em] text-slate-900">{code}</code>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              void navigator.clipboard?.writeText(code).then(() => {
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1800);
              });
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-blue-50"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            {copied ? t('common.copied') : t('common.copy')}
          </button>
          <button
            type="button"
            onClick={download}
            className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-blue-50"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            {t('auth.downloadCode')}
          </button>
        </div>
      </div>
      <label className="flex cursor-pointer items-start gap-3 text-[15px] text-slate-900">
        <input
          type="checkbox"
          checked={confirmed}
          onChange={(e) => setConfirmed(e.target.checked)}
          className="mt-1 h-4 w-4 rounded border-slate-300 accent-blue-600"
        />
        <span>{t('auth.savedIt')}</span>
      </label>
      <PrimaryButton busy={false} disabled={!confirmed} icon={Smile} type="button" onClick={onDone}>
        {t('auth.startLearning')}
      </PrimaryButton>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Modal                                                               */
/* ------------------------------------------------------------------ */

export const AuthModal: React.FC = () => {
  const auth = useAuth();
  const { t, lang } = useI18n();
  const toast = useToast();
  const uid = useId();
  const mode = auth.modalMode;

  const [view, setView] = useState<AuthMode | 'usage'>('login');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recovery, setRecovery] = useState<{ code: string; username: string; isReset: boolean } | null>(null);

  // login
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  // register
  const [displayName, setDisplayName] = useState('');
  const [nickname, setNickname] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [agree, setAgree] = useState(false);
  const [usernameState, setUsernameState] = useState<'idle' | 'checking' | 'ok' | 'taken' | 'invalid'>('idle');
  // forgot
  const [recUser, setRecUser] = useState('');
  const [recCode, setRecCode] = useState('');
  const [newPw, setNewPw] = useState('');

  const firstFieldRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (mode) {
      setView(mode);
      setError(null);
      setRecovery(null);
    }
  }, [mode]);

  useEffect(() => {
    if (!mode) return;
    const id = window.setTimeout(() => firstFieldRef.current?.focus(), 60);
    return () => window.clearTimeout(id);
  }, [mode, view]);

  useEffect(() => {
    if (!mode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !recovery) auth.closeAuth();
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [mode, recovery, auth]);

  // Live username availability check while registering.
  useEffect(() => {
    if (view !== 'register' || !username) {
      setUsernameState('idle');
      return;
    }
    setUsernameState('checking');
    const id = window.setTimeout(() => {
      apiRequest<{ valid: boolean; available: boolean }>(`/api/auth/username-available?u=${encodeURIComponent(username)}`)
        .then((r) => setUsernameState(!r.valid ? 'invalid' : r.available ? 'ok' : 'taken'))
        .catch(() => setUsernameState('idle'));
    }, 400);
    return () => window.clearTimeout(id);
  }, [username, view]);

  const switchView = (next: AuthMode | 'usage') => {
    setView(next);
    setError(null);
  };

  const finishLogin = (name: string, isNew: boolean) => {
    toast.push(isNew ? t('auth.welcomeNew', { name }) : t('auth.welcomeBack', { name }), 'success');
    auth.closeAuth();
    setPassword('');
  };

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (err) {
      setError(authErrorMessage(t, err));
    } finally {
      setBusy(false);
    }
  };

  const onLogin = (e: React.FormEvent) => {
    e.preventDefault();
    void run(async () => {
      const user = await auth.login(identifier.trim(), password, remember);
      finishLogin(friendlyName(user), false);
    });
  };

  const onRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (regPassword !== confirmPw) {
      setError(t('auth.passwordMismatch'));
      return;
    }
    if (!agree) {
      setError(t('auth.mustAgree'));
      return;
    }
    void run(async () => {
      const res = await auth.register({
        username: username.trim(),
        displayName: displayName.trim(),
        nickname: nickname.trim(),
        email: email.trim(),
        password: regPassword,
        language: lang,
      });
      setRecovery({ code: res.recoveryCode, username: res.user.username, isReset: false });
      setRegPassword('');
      setConfirmPw('');
    });
  };

  const onRecover = (e: React.FormEvent) => {
    e.preventDefault();
    void run(async () => {
      const res = await auth.recover(recUser.trim(), recCode, newPw);
      setRecovery({ code: res.recoveryCode, username: res.user.username, isReset: true });
      setNewPw('');
      setRecCode('');
    });
  };

  const onGoogle = (credential: string) => {
    void run(async () => {
      const res = await auth.loginWithGoogle(credential);
      finishLogin(friendlyName(res.user), res.isNew);
    });
  };

  const usernameHint = useMemo(() => {
    switch (usernameState) {
      case 'checking':
        return <span className="text-slate-500">{t('auth.usernameChecking')}</span>;
      case 'ok':
        return <span className="text-emerald-700">✓ {t('auth.usernameAvailable')}</span>;
      case 'taken':
        return <span className="text-red-600">{t('auth.usernameTaken')}</span>;
      case 'invalid':
        return <span className="text-red-600">{t('auth.usernameHint')}</span>;
      default:
        return <span className="text-slate-500">{t('auth.usernameHint')}</span>;
    }
  }, [usernameState, t]);

  if (!mode) return null;

  const title = view === 'forgot' ? t('auth.forgotTitle') : t('auth.quickTitle');
  const subtitle = view === 'forgot' ? t('auth.forgotDesc') : t('auth.quickSubtitle');
  const tabs: Array<{ id: 'login' | 'register' | 'usage'; label: string; icon?: React.ComponentType<{ className?: string }> }> = [
    { id: 'login', label: t('auth.tabSignIn') },
    { id: 'register', label: t('auth.tabCreate') },
    { id: 'usage', label: t('auth.tabUsage'), icon: Sparkles },
  ];
  const googleBlock = view === 'login' || view === 'register' ? (
    <div className="mt-5 space-y-5">
      <div className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
        <span className="h-px flex-1 bg-slate-200" />
        {t('common.or')}
        <span className="h-px flex-1 bg-slate-200" />
      </div>
      {auth.googleClientId ? (
        <GoogleButton clientId={auth.googleClientId} onCredential={onGoogle} />
      ) : (
        <button
          type="button"
          onClick={() => setError(t('auth.googleOff'))}
          className="inline-flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white text-[15px] font-semibold text-slate-800 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          <GoogleGlyph />
          {t('auth.google')}
        </button>
      )}
    </div>
  ) : null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-3 backdrop-blur-[2px] sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !recovery) auth.closeAuth();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${uid}-title`}
        className="auth-pop relative w-full max-w-[460px] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-slate-950/30"
      >
        <div className="max-h-[92vh] overflow-y-auto px-6 pb-7 pt-7 sm:px-8">
          {!recovery && (
            <button
              type="button"
              onClick={auth.closeAuth}
              aria-label={t('auth.closeAria')}
              className="absolute right-4 top-4 z-10 rounded-full p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          )}

          {recovery ? (
            <RecoveryCodeStep
              code={recovery.code}
              username={recovery.username}
              isReset={recovery.isReset}
              onDone={() => {
                const name = auth.user ? friendlyName(auth.user) : recovery.username;
                toast.push(recovery.isReset ? t('auth.resetDone') : t('auth.welcomeNew', { name }), 'success');
                setRecovery(null);
                auth.closeAuth();
              }}
            />
          ) : (
            <>
              <h2 id={`${uid}-title`} className="pr-8 font-display text-[28px] font-semibold leading-tight tracking-tight text-slate-950">
                {title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{subtitle}</p>

              {view !== 'forgot' && (
                <div role="tablist" aria-label={t('auth.quickTitle')} className="mt-5 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
                  {tabs.map((tab) => {
                    const active = view === tab.id;
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => switchView(tab.id)}
                        className={`inline-flex h-9 items-center justify-center gap-1.5 truncate rounded-lg px-2 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:text-sm ${
                          active ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {Icon && <Icon className="h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />}
                        <span className="truncate">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {error && (
                <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
                  {error}
                </div>
              )}

              {view === 'login' && (
                <form onSubmit={onLogin} className="mt-5 space-y-4" noValidate>
                  <div>
                    <FieldLabel htmlFor={`${uid}-id`}>{t('auth.identifier')}</FieldLabel>
                    <TextField
                      ref={firstFieldRef}
                      id={`${uid}-id`}
                      icon={User}
                      autoComplete="username"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder={t('auth.identifierPlaceholder')}
                      required
                    />
                  </div>
                  <div>
                    <FieldLabel
                      htmlFor={`${uid}-pw`}
                      aside={
                        <button
                          type="button"
                          onClick={() => {
                            setRecUser(identifier.includes('@') ? '' : identifier);
                            switchView('forgot');
                          }}
                          className="text-sm font-semibold text-blue-600 hover:text-blue-800"
                        >
                          {t('auth.forgot')}
                        </button>
                      }
                    >
                      {t('auth.password')}
                    </FieldLabel>
                    <PasswordField
                      id={`${uid}-pw`}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={t('auth.passwordPlaceholder')}
                      showLabel={t('auth.showPassword')}
                      hideLabel={t('auth.hidePassword')}
                      required
                    />
                  </div>
                  <label className="flex cursor-pointer items-center gap-2.5 text-[15px] text-slate-900">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 accent-blue-600"
                    />
                    {t('auth.remember')}
                  </label>
                  <div className="pt-1">
                    <PrimaryButton busy={busy} disabled={!identifier.trim() || !password} icon={KeyRound}>
                      {busy ? t('auth.loggingIn') : t('auth.signInBtn')}
                    </PrimaryButton>
                  </div>
                </form>
              )}

              {view === 'register' && (
                <form onSubmit={onRegister} className="mt-5 space-y-4" noValidate>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <FieldLabel htmlFor={`${uid}-name`}>{t('auth.displayName')}</FieldLabel>
                      <TextField
                        ref={firstFieldRef}
                        id={`${uid}-name`}
                        icon={User}
                        autoComplete="name"
                        maxLength={60}
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder={t('auth.displayNamePlaceholder')}
                        required
                      />
                    </div>
                    <div>
                      <FieldLabel htmlFor={`${uid}-nick`}>
                        {t('auth.nickname')} <span className="font-medium text-slate-500">({t('common.optional')})</span>
                      </FieldLabel>
                      <TextField
                        id={`${uid}-nick`}
                        icon={Smile}
                        autoComplete="nickname"
                        maxLength={30}
                        value={nickname}
                        onChange={(e) => setNickname(e.target.value)}
                        placeholder={t('auth.nicknamePlaceholder')}
                      />
                    </div>
                  </div>
                  <div>
                    <FieldLabel htmlFor={`${uid}-user`}>{t('auth.username')}</FieldLabel>
                    <TextField
                      id={`${uid}-user`}
                      icon={AtSign}
                      autoComplete="username"
                      maxLength={20}
                      value={username}
                      invalid={usernameState === 'taken' || usernameState === 'invalid'}
                      onChange={(e) => setUsername(e.target.value.replace(/\s/g, ''))}
                      placeholder={t('auth.usernamePlaceholder')}
                      aria-describedby={`${uid}-user-hint`}
                      required
                    />
                    <p id={`${uid}-user-hint`} className="mt-2 text-xs" aria-live="polite">
                      {usernameHint}
                    </p>
                  </div>
                  <div>
                    <FieldLabel htmlFor={`${uid}-email`}>
                      {t('auth.email')} <span className="font-medium text-slate-500">({t('common.optional')})</span>
                    </FieldLabel>
                    <TextField
                      id={`${uid}-email`}
                      icon={AtSign}
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t('auth.emailPlaceholder')}
                    />
                  </div>
                  <div>
                    <FieldLabel htmlFor={`${uid}-newpw`}>{t('auth.password')}</FieldLabel>
                    <PasswordField
                      id={`${uid}-newpw`}
                      autoComplete="new-password"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder={t('auth.passwordPlaceholder')}
                      showLabel={t('auth.showPassword')}
                      hideLabel={t('auth.hidePassword')}
                      required
                    />
                    <StrengthMeter password={regPassword} />
                  </div>
                  <div>
                    <FieldLabel htmlFor={`${uid}-confirm`}>{t('auth.confirmPassword')}</FieldLabel>
                    <PasswordField
                      id={`${uid}-confirm`}
                      autoComplete="new-password"
                      value={confirmPw}
                      invalid={Boolean(confirmPw) && confirmPw !== regPassword}
                      onChange={(e) => setConfirmPw(e.target.value)}
                      placeholder={t('auth.confirmPlaceholder')}
                      showLabel={t('auth.showPassword')}
                      hideLabel={t('auth.hidePassword')}
                      required
                    />
                    {confirmPw && confirmPw !== regPassword && (
                      <p className="mt-2 text-xs text-red-600">{t('auth.passwordMismatch')}</p>
                    )}
                  </div>
                  <label className="flex cursor-pointer items-start gap-2.5 text-sm leading-relaxed text-slate-900">
                    <input
                      type="checkbox"
                      checked={agree}
                      onChange={(e) => setAgree(e.target.checked)}
                      className="mt-1 h-4 w-4 rounded border-slate-300 accent-blue-600"
                    />
                    {t('auth.agree')}
                  </label>
                  <PrimaryButton
                    busy={busy}
                    disabled={!displayName.trim() || !username || !regPassword || usernameState === 'taken'}
                    icon={UserPlus}
                  >
                    {busy ? t('auth.registering') : t('auth.registerBtn')}
                  </PrimaryButton>
                </form>
              )}

              {googleBlock}

              {view === 'usage' && <AiUsagePanel />}

              {view === 'forgot' && (
                <form onSubmit={onRecover} className="mt-5 space-y-4" noValidate>
                  <div>
                    <FieldLabel htmlFor={`${uid}-ruser`}>{t('auth.username')}</FieldLabel>
                    <TextField
                      ref={firstFieldRef}
                      id={`${uid}-ruser`}
                      icon={User}
                      autoComplete="username"
                      value={recUser}
                      onChange={(e) => setRecUser(e.target.value)}
                      placeholder={t('auth.usernamePlaceholder')}
                      required
                    />
                  </div>
                  <div>
                    <FieldLabel htmlFor={`${uid}-rcode`}>{t('auth.recoveryCode')}</FieldLabel>
                    <TextField
                      id={`${uid}-rcode`}
                      icon={KeyRound}
                      autoComplete="one-time-code"
                      value={recCode}
                      onChange={(e) => setRecCode(e.target.value.toUpperCase())}
                      placeholder={t('auth.recoveryCodePlaceholder')}
                      className="font-mono"
                      required
                    />
                  </div>
                  <div>
                    <FieldLabel htmlFor={`${uid}-rpw`}>{t('auth.newPassword')}</FieldLabel>
                    <PasswordField
                      id={`${uid}-rpw`}
                      autoComplete="new-password"
                      value={newPw}
                      onChange={(e) => setNewPw(e.target.value)}
                      placeholder={t('auth.passwordPlaceholder')}
                      showLabel={t('auth.showPassword')}
                      hideLabel={t('auth.hidePassword')}
                      required
                    />
                    <StrengthMeter password={newPw} />
                  </div>
                  <PrimaryButton busy={busy} disabled={!recUser.trim() || !recCode.trim() || !newPw} icon={KeyRound}>
                    {busy ? t('auth.resetting') : t('auth.resetBtn')}
                  </PrimaryButton>
                  <p className="text-center">
                    <button type="button" onClick={() => switchView('login')} className="text-[15px] font-bold text-blue-600 hover:text-blue-800">
                      ← {t('auth.backToLogin')}
                    </button>
                  </p>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
