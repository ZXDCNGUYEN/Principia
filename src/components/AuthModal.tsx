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
  LogIn,
  ShieldCheck,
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
    <label htmlFor={htmlFor} className="text-[15px] font-bold text-[#1B2A4A]">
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
      className={`flex h-[52px] items-center gap-3 rounded-2xl border-2 bg-[#F6F8FC] px-4 transition-colors focus-within:bg-white ${
        invalid ? 'border-red-300 focus-within:border-red-400' : 'border-[#E1E7F0] focus-within:border-[#2F80ED]'
      } ${className}`}
    >
      <Icon className="h-5 w-5 shrink-0 text-[#4A5D7E]" aria-hidden="true" />
      <input
        ref={ref}
        {...rest}
        aria-invalid={invalid || undefined}
        className="h-full min-w-0 flex-1 bg-transparent text-[16px] text-[#1B2A4A] placeholder:text-[#9AA8BF] focus:outline-none"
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
          className="rounded-full p-1 text-[#4A5D7E] hover:text-[#1B2A4A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F80ED]"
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
    className="relative inline-flex h-14 w-full items-center justify-center gap-3 rounded-full bg-[#1C7CF4] text-lg font-extrabold text-white shadow-[0_4px_0_#0B5FC4] transition-[transform,box-shadow,background-color] hover:bg-[#1272EC] active:translate-y-[3px] active:shadow-[0_1px_0_#0B5FC4] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#2F80ED]/30"
  >
    {busy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Icon className="h-5 w-5" aria-hidden="true" />}
    <span>{children}</span>
  </button>
);

const StrengthMeter: React.FC<{ password: string }> = ({ password }) => {
  const { t } = useI18n();
  const score = passwordStrength(password);
  if (!password) return <p className="mt-2 text-xs text-[#6B7A93]">{t('auth.pwRules')}</p>;
  const labels = [t('auth.strengthWeak'), t('auth.strengthWeak'), t('auth.strengthFair'), t('auth.strengthGood'), t('auth.strengthStrong')];
  const colors = ['#DC3C3D', '#DC3C3D', '#F18A59', '#2F80ED', '#0AAC23'];
  return (
    <div className="mt-2 space-y-1.5" aria-live="polite">
      <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className="h-1.5 rounded-full transition-colors"
            style={{ backgroundColor: i <= Math.max(1, score) ? colors[score] : '#E1E7F0' }}
          />
        ))}
      </div>
      <p className="text-xs text-[#6B7A93]">
        {t('auth.strength', { level: labels[score] })} · {t('auth.pwRules')}
      </p>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Illustrated side panel                                              */
/* ------------------------------------------------------------------ */

const IllustrationPanel: React.FC = () => {
  const { t } = useI18n();
  const tips = [t('auth.tip1'), t('auth.tip2'), t('auth.tip3'), t('auth.tip4')];
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setTipIndex((i) => (i + 1) % 4), 4500);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="auth-grid relative hidden min-h-[620px] flex-col items-center overflow-hidden bg-[#EEF5FF] px-8 pb-8 pt-10 md:flex">
      {/* decorative shapes */}
      <svg className="absolute right-10 top-10 h-12 w-14 rotate-6 text-[#2F80ED]" viewBox="0 0 56 48" fill="none" aria-hidden="true">
        <path d="M4 16V4h14M52 32v12H38" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M38 4h14v12M18 44H4V32" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" opacity="0.35" />
      </svg>
      <span className="absolute left-8 top-[46%] select-none font-display text-4xl font-bold text-[#2F80ED]/25" aria-hidden="true">∫</span>
      <span className="absolute right-10 top-[42%] select-none font-display text-3xl font-bold text-[#F97316]/35" aria-hidden="true">π</span>
      <span className="absolute bottom-24 left-12 select-none font-display text-3xl font-bold text-[#0AAC23]/30" aria-hidden="true">Σ</span>
      <svg className="absolute bottom-24 right-8 h-8 w-16 text-[#F97316]" viewBox="0 0 64 32" fill="none" aria-hidden="true">
        <path d="M18 4 6 16l12 12M46 4l12 12-12 12" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>

      {/* speech bubble */}
      <div className="relative z-10 w-full max-w-[360px] rounded-[22px] border-[2.5px] border-[#2F80ED] bg-white px-6 pb-4 pt-5 shadow-[0_6px_0_rgba(47,128,237,0.12)]">
        <p key={tipIndex} className="tip-fade min-h-[56px] text-[19px] font-extrabold leading-snug text-[#1B2A4A]">
          {tips[tipIndex]}
        </p>
        <div className="mt-3 flex items-center gap-1.5" role="tablist" aria-label="Tips">
          {tips.map((_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={i === tipIndex}
              aria-label={`${i + 1}`}
              onClick={() => setTipIndex(i)}
              className={`h-2 rounded-full transition-all ${i === tipIndex ? 'w-6 bg-[#1C7CF4]' : 'w-2 bg-[#BFD7F8] hover:bg-[#93BBF2]'}`}
            />
          ))}
        </div>
        <span
          className="absolute -bottom-[11px] left-[84px] h-5 w-5 rotate-45 border-b-[2.5px] border-r-[2.5px] border-[#2F80ED] bg-white"
          aria-hidden="true"
        />
      </div>

      <Mascot className="relative z-10 mt-6 w-[260px] max-w-full" />

      <div className="relative z-10 mt-auto flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-xs font-semibold text-[#4A5D7E] ring-1 ring-[#D6E4F7]">
        <ShieldCheck className="h-4 w-4 text-[#0AAC23]" aria-hidden="true" />
        <span>{t('auth.securityNote')}</span>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Recovery-code step                                                  */
/* ------------------------------------------------------------------ */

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
      <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E8F2FF] text-[#1C7CF4]">
        <KeyRound className="h-7 w-7" aria-hidden="true" />
      </div>
      <div className="space-y-2">
        <h2 className="font-sans text-3xl font-extrabold tracking-tight text-[#1B2A4A]">{t('auth.recoveryTitle')}</h2>
        <p className="text-[15px] leading-relaxed text-[#4A5D7E]">{isReset ? t('auth.recoveryNewDesc') : t('auth.recoveryDesc')}</p>
      </div>
      <div className="rounded-2xl border-2 border-dashed border-[#2F80ED]/50 bg-[#F6F9FF] px-5 py-5 text-center">
        <code className="select-all font-mono text-2xl font-semibold tracking-[0.12em] text-[#1B2A4A]">{code}</code>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              void navigator.clipboard?.writeText(code).then(() => {
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1800);
              });
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D6E4F7] bg-white px-4 py-2 text-sm font-semibold text-[#1B2A4A] hover:bg-[#EEF5FF]"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            {copied ? t('common.copied') : t('common.copy')}
          </button>
          <button
            type="button"
            onClick={download}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D6E4F7] bg-white px-4 py-2 text-sm font-semibold text-[#1B2A4A] hover:bg-[#EEF5FF]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            {t('auth.downloadCode')}
          </button>
        </div>
      </div>
      <label className="flex cursor-pointer items-start gap-3 text-[15px] text-[#1B2A4A]">
        <input
          type="checkbox"
          checked={confirmed}
          onChange={(e) => setConfirmed(e.target.checked)}
          className="mt-1 h-4 w-4 rounded border-slate-300 accent-[#1C7CF4]"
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

  const [view, setView] = useState<AuthMode>('login');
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

  const switchView = (next: AuthMode) => {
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
        return <span className="text-[#6B7A93]">{t('auth.usernameChecking')}</span>;
      case 'ok':
        return <span className="text-emerald-700">✓ {t('auth.usernameAvailable')}</span>;
      case 'taken':
        return <span className="text-red-600">{t('auth.usernameTaken')}</span>;
      case 'invalid':
        return <span className="text-red-600">{t('auth.usernameHint')}</span>;
      default:
        return <span className="text-[#6B7A93]">{t('auth.usernameHint')}</span>;
    }
  }, [usernameState, t]);

  if (!mode) return null;

  const title =
    view === 'login' ? t('auth.loginTitle') : view === 'register' ? t('auth.registerTitle') : t('auth.forgotTitle');
  const subtitle =
    view === 'login' ? t('auth.loginWelcome') : view === 'register' ? t('auth.registerWelcome') : t('auth.forgotDesc');

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/55 p-3 backdrop-blur-[2px] sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !recovery) auth.closeAuth();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${uid}-title`}
        className="auth-pop relative grid max-h-[94vh] w-full max-w-[1000px] overflow-hidden rounded-[28px] bg-white shadow-2xl shadow-slate-950/30 md:grid-cols-[1fr_1.08fr]"
      >
        <IllustrationPanel />

        <div className="max-h-[94vh] overflow-y-auto px-6 pb-8 pt-10 sm:px-12 sm:pt-12">
          {!recovery && (
            <button
              type="button"
              onClick={auth.closeAuth}
              aria-label={t('auth.closeAria')}
              className="absolute right-4 top-4 z-10 rounded-full p-2 text-[#4A5D7E] hover:bg-slate-100 hover:text-[#1B2A4A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F80ED]"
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
              <h2 id={`${uid}-title`} className="font-sans text-[40px] font-extrabold leading-tight tracking-tight text-[#1B2A4A]">
                {title}
              </h2>
              <p className="mt-2 text-[17px] font-medium text-[#4A5D7E]">{subtitle}</p>

              {view !== 'forgot' && auth.googleClientId && (
                <div className="mt-7 space-y-6">
                  <GoogleButton clientId={auth.googleClientId} onCredential={onGoogle} />
                  <div className="flex items-center gap-4 text-sm font-bold tracking-[0.18em] text-[#6B7A93]">
                    <span className="h-px flex-1 bg-[#DCE3EE]" />
                    {t('common.or')}
                    <span className="h-px flex-1 bg-[#DCE3EE]" />
                  </div>
                </div>
              )}

              {error && (
                <div role="alert" className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
                  {error}
                </div>
              )}

              {view === 'login' && (
                <form onSubmit={onLogin} className="mt-7 space-y-5" noValidate>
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
                          className="text-[15px] font-bold text-[#1C7CF4] hover:text-[#0B5FC4]"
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
                  <label className="flex cursor-pointer items-center gap-2.5 text-[15px] text-[#1B2A4A]">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 accent-[#1C7CF4]"
                    />
                    {t('auth.remember')}
                  </label>
                  <div className="pt-1">
                    <PrimaryButton busy={busy} disabled={!identifier.trim() || !password} icon={LogIn}>
                      {busy ? t('auth.loggingIn') : t('auth.loginBtn')}
                    </PrimaryButton>
                  </div>
                  <p className="pt-1 text-center text-[15px] text-[#4A5D7E]">
                    {t('auth.noAccount')}{' '}
                    <button type="button" onClick={() => switchView('register')} className="font-bold text-[#1C7CF4] hover:text-[#0B5FC4]">
                      {t('auth.signupLink')}
                    </button>
                  </p>
                </form>
              )}

              {view === 'register' && (
                <form onSubmit={onRegister} className="mt-7 space-y-5" noValidate>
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
                        {t('auth.nickname')} <span className="font-medium text-[#6B7A93]">({t('common.optional')})</span>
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
                      {t('auth.email')} <span className="font-medium text-[#6B7A93]">({t('common.optional')})</span>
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
                  <label className="flex cursor-pointer items-start gap-2.5 text-sm leading-relaxed text-[#1B2A4A]">
                    <input
                      type="checkbox"
                      checked={agree}
                      onChange={(e) => setAgree(e.target.checked)}
                      className="mt-1 h-4 w-4 rounded border-slate-300 accent-[#1C7CF4]"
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
                  <p className="text-center text-[15px] text-[#4A5D7E]">
                    {t('auth.haveAccount')}{' '}
                    <button type="button" onClick={() => switchView('login')} className="font-bold text-[#1C7CF4] hover:text-[#0B5FC4]">
                      {t('auth.loginLink')}
                    </button>
                  </p>
                </form>
              )}

              {view === 'forgot' && (
                <form onSubmit={onRecover} className="mt-7 space-y-5" noValidate>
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
                    <button type="button" onClick={() => switchView('login')} className="text-[15px] font-bold text-[#1C7CF4] hover:text-[#0B5FC4]">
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
