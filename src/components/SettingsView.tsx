import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  Copy,
  Database,
  Download,
  KeyRound,
  Loader2,
  LogOut,
  Pencil,
  ShieldCheck,
  Trash2,
  Upload,
  UserRound,
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { authErrorMessage, friendlyName, passwordStrength, type Gender, type PublicUser, type UiLanguage } from '../auth/api';
import { LANGUAGES, useI18n, type TKey } from '../i18n/core';
import { readGuestData } from '../progress/useStudyData';
import type { ProgressMap } from '../utils/progress';
import type { ProblemSession } from '../utils/socraticEngine';
import { Avatar } from './Avatar';
import { DAILY_GOAL_OPTIONS } from './ProgressView';
import { useToast } from './Toasts';

export type SettingsSection = 'basic' | 'account' | 'learning' | 'data';

interface SettingsViewProps {
  section: SettingsSection;
  onSectionChange: (section: SettingsSection) => void;
  history: ProblemSession[];
  progress: ProgressMap;
  onImportGuest: () => number;
  onClearHistory: () => void;
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

async function resizeImageToDataUrl(file: File, size = 160): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const sx = (img.naturalWidth - side) / 2;
    const sy = (img.naturalHeight - side) / 2;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
    return canvas.toDataURL('image/jpeg', 0.86);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function downloadText(filename: string, text: string, type = 'application/json') {
  const blob = new Blob([text], { type: `${type};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20';

/* ------------------------------------------------------------------ */
/* LeetCode-style editable row                                         */
/* ------------------------------------------------------------------ */

interface EditableRowProps {
  label: string;
  value: string;
  placeholder: string;
  description?: string;
  kind?: 'text' | 'textarea' | 'date' | 'url' | 'email' | 'select';
  options?: Array<{ value: string; label: string }>;
  maxLength?: number;
  display?: React.ReactNode;
  onSave: (value: string) => Promise<void>;
}

const EditableRow: React.FC<EditableRowProps> = ({
  label,
  value,
  placeholder,
  description,
  kind = 'text',
  options,
  maxLength,
  display,
  onSave,
}) => {
  const { t } = useI18n();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement & HTMLTextAreaElement & HTMLSelectElement>(null);

  useEffect(() => {
    if (!editing) setDraft(value);
  }, [value, editing]);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      await onSave(draft.trim());
      setEditing(false);
    } catch (err) {
      setError(authErrorMessage(t, err));
    } finally {
      setBusy(false);
    }
  };

  const shown =
    display ?? (kind === 'select' ? (value ? options?.find((o) => o.value === value)?.label ?? '' : '') : value);

  return (
    <div className="grid grid-cols-1 gap-2 border-b border-slate-100 py-4 last:border-b-0 sm:grid-cols-[180px_1fr_auto] sm:items-start sm:gap-6">
      <div className="pt-0.5 text-sm font-medium text-slate-900">
        {label}
        {description && <p className="mt-0.5 text-xs font-normal text-slate-500">{description}</p>}
      </div>

      {editing ? (
        <form
          className="space-y-2.5 sm:col-span-2"
          onSubmit={(e) => {
            e.preventDefault();
            void save();
          }}
        >
          {kind === 'textarea' ? (
            <textarea
              ref={inputRef}
              rows={4}
              maxLength={maxLength}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={placeholder}
              className={inputClass}
            />
          ) : kind === 'select' ? (
            <select ref={inputRef} value={draft} onChange={(e) => setDraft(e.target.value)} className={inputClass}>
              {options?.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          ) : (
            <input
              ref={inputRef}
              type={kind === 'url' ? 'url' : kind === 'email' ? 'email' : kind === 'date' ? 'date' : 'text'}
              maxLength={maxLength}
              max={kind === 'date' ? new Date().toISOString().slice(0, 10) : undefined}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={placeholder}
              className={inputClass}
            />
          )}
          {error && <p className="text-xs text-red-600">{error}</p>}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setEditing(false);
                setError(null);
              }}
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
              {t('common.save')}
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className={`min-w-0 whitespace-pre-wrap break-words text-sm ${shown ? 'text-slate-700' : 'text-slate-400'}`}>
            {shown || placeholder}
          </div>
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="inline-flex items-center gap-1 justify-self-start text-sm font-medium text-blue-700 hover:text-blue-800 sm:justify-self-end"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            {t('common.edit')}
          </button>
        </>
      )}
    </div>
  );
};

const SectionCard: React.FC<{ title: string; children: React.ReactNode; tone?: 'default' | 'danger' }> = ({
  title,
  children,
  tone = 'default',
}) => (
  <section className={`rounded-xl border bg-white px-5 py-2 sm:px-6 ${tone === 'danger' ? 'border-red-200' : 'border-slate-200'}`}>
    <h2 className={`border-b py-3.5 text-base font-semibold ${tone === 'danger' ? 'border-red-100 text-red-700' : 'border-slate-100 text-slate-950'}`}>
      {title}
    </h2>
    {children}
  </section>
);

const ActionRow: React.FC<{ label: string; description?: string; children: React.ReactNode }> = ({ label, description, children }) => (
  <div className="grid grid-cols-1 gap-2 border-b border-slate-100 py-4 last:border-b-0 sm:grid-cols-[180px_1fr] sm:gap-6">
    <div className="text-sm font-medium text-slate-900">
      {label}
      {description && <p className="mt-0.5 text-xs font-normal text-slate-500">{description}</p>}
    </div>
    <div className="min-w-0">{children}</div>
  </div>
);

function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: Array<{ id: T; label: string }>;
  onChange: (v: T) => void;
}) {
  return (
    <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          onClick={() => onChange(o.id)}
          aria-pressed={value === o.id}
          className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
            value === o.id ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600 hover:text-slate-950'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Sections                                                            */
/* ------------------------------------------------------------------ */

const BasicInfoSection: React.FC<{ user: PublicUser }> = ({ user }) => {
  const { t } = useI18n();
  const auth = useAuth();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const p = user.profile;

  const saveProfile = async (patch: Partial<PublicUser['profile']>) => {
    await auth.updateProfile({ profile: patch });
    toast.push(t('settings.saved'), 'success');
  };

  const onAvatarFile = async (file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) return;
    setAvatarBusy(true);
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      await saveProfile({ avatarDataUrl: dataUrl });
    } catch (err) {
      toast.push(authErrorMessage(t, err), 'error');
    } finally {
      setAvatarBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const genderOptions: Array<{ value: Gender; label: string }> = [
    { value: '', label: t('common.notSet') },
    { value: 'male', label: t('settings.genderMale') },
    { value: 'female', label: t('settings.genderFemale') },
    { value: 'other', label: t('settings.genderOther') },
    { value: 'prefer_not', label: t('settings.genderPreferNot') },
  ];

  return (
    <div className="space-y-6">
      <SectionCard title={t('settings.avatar')}>
        <div className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center">
          <Avatar name={p.displayName || user.username} imageUrl={p.avatarDataUrl} color={p.avatarColor} size={88} />
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => void onAvatarFile(e.target.files?.[0])} />
              <button
                type="button"
                disabled={avatarBusy}
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-60"
              >
                {avatarBusy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Upload className="h-4 w-4" aria-hidden="true" />}
                {t('settings.changeAvatar')}
              </button>
              {p.avatarDataUrl && (
                <button
                  type="button"
                  onClick={() => void saveProfile({ avatarDataUrl: '' })}
                  className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
                >
                  {t('settings.removeAvatar')}
                </button>
              )}
            </div>
            <p className="text-xs text-slate-500">{t('settings.avatarHint')}</p>
          </div>
        </div>
      </SectionCard>

      <SectionCard title={t('settings.groupProfile')}>
        <EditableRow label={t('settings.name')} value={p.displayName} placeholder={t('settings.placeholderName')} maxLength={60} onSave={(v) => saveProfile({ displayName: v })} />
        <EditableRow label={t('settings.nickname')} value={p.nickname} placeholder={t('settings.placeholderNickname')} maxLength={30} onSave={(v) => saveProfile({ nickname: v })} />
        <EditableRow
          label={t('settings.gender')}
          value={p.gender}
          kind="select"
          options={genderOptions}
          placeholder={t('common.notSet')}
          onSave={(v) => saveProfile({ gender: v as Gender })}
        />
        <EditableRow
          label={t('settings.birthday')}
          value={p.birthday}
          kind="date"
          display={p.birthday ? new Date(`${p.birthday}T12:00:00`).toLocaleDateString(document.documentElement.lang, { dateStyle: 'long' }) : ''}
          placeholder={t('common.notSet')}
          onSave={(v) => saveProfile({ birthday: v })}
        />
        <EditableRow label={t('settings.location')} value={p.location} placeholder={t('settings.placeholderLocation')} maxLength={80} onSave={(v) => saveProfile({ location: v })} />
        <EditableRow label={t('settings.bio')} value={p.bio} kind="textarea" placeholder={t('settings.bioPlaceholder')} maxLength={500} onSave={(v) => saveProfile({ bio: v })} />
      </SectionCard>

      <SectionCard title={t('settings.groupStudy')}>
        <EditableRow label={t('settings.school')} value={p.school} placeholder={t('settings.placeholderSchool')} maxLength={100} onSave={(v) => saveProfile({ school: v })} />
        <EditableRow label={t('settings.grade')} value={p.grade} placeholder={t('settings.placeholderGrade')} maxLength={40} onSave={(v) => saveProfile({ grade: v })} />
        <EditableRow label={t('settings.goals')} value={p.goals} placeholder={t('settings.goalsPlaceholder')} maxLength={200} onSave={(v) => saveProfile({ goals: v })} />
      </SectionCard>

      <SectionCard title={t('settings.groupLinks')}>
        <EditableRow label={t('settings.website')} value={p.website} kind="url" placeholder={t('settings.placeholderUrl')} maxLength={200} onSave={(v) => saveProfile({ website: v })} />
        <EditableRow label={t('settings.github')} value={p.github} placeholder={t('settings.placeholderGithub')} maxLength={60} onSave={(v) => saveProfile({ github: v.replace(/^@/, '') })} />
        <EditableRow label={t('settings.linkedin')} value={p.linkedin} kind="url" placeholder={t('settings.placeholderLinkedin')} maxLength={200} onSave={(v) => saveProfile({ linkedin: v })} />
      </SectionCard>
    </div>
  );
};

const PasswordPanel: React.FC<{ user: PublicUser }> = ({ user }) => {
  const { t, formatDate } = useI18n();
  const auth = useAuth();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newCode, setNewCode] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (next !== confirm) {
      setError(t('auth.passwordMismatch'));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await auth.changePassword(current, next);
      toast.push(t('settings.passwordChanged'), 'success');
      setCurrent('');
      setNext('');
      setConfirm('');
      setOpen(false);
      if (res.recoveryCode) setNewCode(res.recoveryCode);
    } catch (err) {
      setError(authErrorMessage(t, err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm text-slate-700">
          {user.hasPassword
            ? t('settings.passwordSet', { date: user.passwordChangedAt ? formatDate(user.passwordChangedAt) : '—' })
            : t('settings.passwordNotSet')}
        </span>
        {!open && (
          <button type="button" onClick={() => setOpen(true)} className="text-sm font-medium text-blue-700 hover:text-blue-800">
            {user.hasPassword ? t('settings.changePassword') : t('settings.setPassword')}
          </button>
        )}
      </div>
      {open && (
        <form onSubmit={submit} className="space-y-2.5 rounded-lg bg-slate-50 p-4">
          {user.hasPassword && (
            <input type="password" autoComplete="current-password" placeholder={t('settings.currentPassword')} value={current} onChange={(e) => setCurrent(e.target.value)} className={inputClass} />
          )}
          <input type="password" autoComplete="new-password" placeholder={t('settings.newPassword')} value={next} onChange={(e) => setNext(e.target.value)} className={inputClass} />
          <input type="password" autoComplete="new-password" placeholder={t('settings.confirmNewPassword')} value={confirm} onChange={(e) => setConfirm(e.target.value)} className={inputClass} />
          <p className="text-xs text-slate-500">
            {t('auth.strength', {
              level: [t('auth.strengthWeak'), t('auth.strengthWeak'), t('auth.strengthFair'), t('auth.strengthGood'), t('auth.strengthStrong')][passwordStrength(next)],
            })}{' '}
            · {t('auth.pwRules')}
          </p>
          {error && <p className="text-xs text-red-600">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100">
              {t('common.cancel')}
            </button>
            <button type="submit" disabled={busy || !next} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
              {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
              {t('common.save')}
            </button>
          </div>
        </form>
      )}
      {newCode && <CodeReveal code={newCode} />}
    </div>
  );
};

const CodeReveal: React.FC<{ code: string }> = ({ code }) => {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border-2 border-dashed border-blue-300 bg-blue-50/60 px-4 py-3">
      <code className="select-all font-mono text-lg font-semibold tracking-[0.1em] text-slate-950">{code}</code>
      <button
        type="button"
        onClick={() =>
          void navigator.clipboard?.writeText(code).then(() => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1600);
          })
        }
        className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-blue-50"
      >
        {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
        {copied ? t('common.copied') : t('common.copy')}
      </button>
      <p className="w-full text-xs text-slate-600">{t('auth.recoveryDesc')}</p>
    </div>
  );
};

const RecoveryPanel: React.FC<{ user: PublicUser }> = ({ user }) => {
  const { t } = useI18n();
  const auth = useAuth();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [code, setCode] = useState<string | null>(null);

  if (!user.hasPassword) return <p className="text-sm text-slate-500">{t('settings.passwordNotSet')}</p>;

  return (
    <div className="space-y-3">
      {!open && !code && (
        <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-50">
          <KeyRound className="h-4 w-4" aria-hidden="true" />
          {t('settings.regenerate')}
        </button>
      )}
      {open && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setError(null);
            try {
              setCode(await auth.regenerateRecovery(password));
              setOpen(false);
              setPassword('');
            } catch (err) {
              setError(authErrorMessage(t, err));
            } finally {
              setBusy(false);
            }
          }}
          className="space-y-2.5 rounded-lg bg-slate-50 p-4"
        >
          <p className="text-xs text-slate-600">{t('settings.regenerateConfirm')}</p>
          <input type="password" autoComplete="current-password" placeholder={t('settings.currentPassword')} value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
          {error && <p className="text-xs text-red-600">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100">
              {t('common.cancel')}
            </button>
            <button type="submit" disabled={busy || !password} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
              {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
              {t('settings.regenerate')}
            </button>
          </div>
        </form>
      )}
      {code && <CodeReveal code={code} />}
    </div>
  );
};

const DeletePanel: React.FC<{ user: PublicUser }> = ({ user }) => {
  const { t } = useI18n();
  const auth = useAuth();
  const toast = useToast();
  const [confirmName, setConfirmName] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ready = confirmName.trim().toLowerCase() === user.username.toLowerCase() && (!user.hasPassword || password);

  return (
    <form
      className="space-y-2.5"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!ready) return;
        setBusy(true);
        setError(null);
        try {
          await auth.deleteAccount(password, confirmName.trim());
          toast.push(t('settings.deleted'), 'info');
        } catch (err) {
          setError(authErrorMessage(t, err));
          setBusy(false);
        }
      }}
    >
      <label className="block text-xs text-slate-600">
        {t('settings.deleteConfirmLabel', { username: user.username })}
        <input value={confirmName} onChange={(e) => setConfirmName(e.target.value)} className={`${inputClass} mt-1`} autoComplete="off" />
      </label>
      {user.hasPassword && (
        <input type="password" autoComplete="current-password" placeholder={t('settings.currentPassword')} value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
      )}
      {error && <p className="text-xs text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={!ready || busy}
        className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Trash2 className="h-4 w-4" aria-hidden="true" />}
        {t('settings.deleteBtn')}
      </button>
    </form>
  );
};

const AccountSection: React.FC<{ user: PublicUser }> = ({ user }) => {
  const { t } = useI18n();
  const auth = useAuth();
  const toast = useToast();
  const [loggingOutAll, setLoggingOutAll] = useState(false);

  return (
    <div className="space-y-6">
      <SectionCard title={t('settings.account')}>
        <EditableRow
          label={t('settings.username')}
          description={t('settings.usernameDesc')}
          value={user.username}
          placeholder={t('auth.usernamePlaceholder')}
          maxLength={20}
          onSave={async (v) => {
            await auth.updateProfile({ username: v });
            toast.push(t('settings.saved'), 'success');
          }}
        />
        <EditableRow
          label={t('settings.email')}
          description={t('settings.emailDesc')}
          value={user.email ?? ''}
          kind="email"
          placeholder={t('auth.emailPlaceholder')}
          onSave={async (v) => {
            await auth.updateProfile({ email: v });
            toast.push(t('settings.saved'), 'success');
          }}
        />
        <ActionRow label={t('settings.password')}>
          <PasswordPanel user={user} />
        </ActionRow>
        <ActionRow label={t('settings.recoveryTitle')} description={t('settings.recoveryDesc')}>
          <RecoveryPanel user={user} />
        </ActionRow>
        <ActionRow label={t('settings.googleTitle')}>
          <span className="inline-flex items-center gap-1.5 text-sm text-slate-700">
            {user.googleEmail ? (
              <>
                <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                {t('settings.googleLinked', { email: user.googleEmail })}
              </>
            ) : (
              <span className="text-slate-400">{t('settings.googleNotLinked')}</span>
            )}
          </span>
        </ActionRow>
        <ActionRow label={t('settings.sessionsTitle')} description={t('settings.sessionsDesc')}>
          <button
            type="button"
            disabled={loggingOutAll}
            onClick={async () => {
              setLoggingOutAll(true);
              try {
                await auth.logoutAll();
                toast.push(t('settings.logoutAllDone'), 'success');
              } catch (err) {
                toast.push(authErrorMessage(t, err), 'error');
              } finally {
                setLoggingOutAll(false);
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-60"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {t('settings.logoutAll')}
          </button>
        </ActionRow>
      </SectionCard>

      <SectionCard title={t('settings.dangerZone')} tone="danger">
        <ActionRow label={t('settings.deleteAccount')} description={t('settings.deleteDesc')}>
          <DeletePanel user={user} />
        </ActionRow>
      </SectionCard>
    </div>
  );
};

const LearningSection: React.FC<{ user: PublicUser }> = ({ user }) => {
  const { t, lang, setLang } = useI18n();
  const auth = useAuth();
  const toast = useToast();
  const prefs = user.preferences;

  const savePrefs = async (patch: Partial<PublicUser['preferences']>) => {
    try {
      await auth.updateProfile({ preferences: patch });
      toast.push(t('settings.saved'), 'success');
    } catch (err) {
      toast.push(authErrorMessage(t, err), 'error');
    }
  };

  return (
    <SectionCard title={t('settings.learning')}>
      <ActionRow label={t('settings.interfaceLanguage')} description={t('settings.interfaceLanguageDesc')}>
        <Segmented<UiLanguage>
          value={lang}
          options={LANGUAGES.map((l) => ({ id: l.id, label: l.label }))}
          onChange={(v) => {
            setLang(v);
            void savePrefs({ language: v });
          }}
        />
      </ActionRow>
      <ActionRow label={t('settings.aiLanguage')} description={t('settings.aiLanguageDesc')}>
        <Segmented<'auto' | UiLanguage>
          value={prefs.aiLanguage}
          options={[{ id: 'auto', label: t('settings.aiFollow') }, ...LANGUAGES.map((l) => ({ id: l.id, label: l.label }))]}
          onChange={(v) => void savePrefs({ aiLanguage: v })}
        />
      </ActionRow>
      <ActionRow label={t('settings.defaultSubject')}>
        <Segmented
          value={prefs.defaultSubject}
          options={(['calculus', 'physics', 'chemistry', 'it'] as const).map((s) => ({ id: s, label: t(`subjects.${s}`) }))}
          onChange={(v) => void savePrefs({ defaultSubject: v })}
        />
      </ActionRow>
      <ActionRow label={t('settings.defaultHint')}>
        <Segmented
          value={prefs.hintStyle}
          options={[
            { id: 'socratic', label: t('intake.socratic') },
            { id: 'scaffolding', label: t('intake.scaffolding') },
          ]}
          onChange={(v) => void savePrefs({ hintStyle: v })}
        />
      </ActionRow>
      <ActionRow label={t('settings.defaultDepth')}>
        <Segmented
          value={prefs.reasoningMode}
          options={[
            { id: 'standard', label: t('intake.standard') },
            { id: 'very_hard', label: t('intake.veryHard') },
          ]}
          onChange={(v) => void savePrefs({ reasoningMode: v })}
        />
      </ActionRow>
      <ActionRow label={t('settings.dailyGoal')} description={t('settings.dailyGoalDesc')}>
        <select
          value={prefs.dailyGoal}
          onChange={(e) => void savePrefs({ dailyGoal: Number(e.target.value) })}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
        >
          {DAILY_GOAL_OPTIONS.map((n) => (
            <option key={n} value={n}>
              {t('settings.stepsPerDay', { n })}
            </option>
          ))}
        </select>
      </ActionRow>
    </SectionCard>
  );
};

const DataSection: React.FC<{
  user: PublicUser;
  history: ProblemSession[];
  progress: ProgressMap;
  onImportGuest: () => number;
  onClearHistory: () => void;
}> = ({ user, history, progress, onImportGuest, onClearHistory }) => {
  const { t } = useI18n();
  const toast = useToast();
  const guestCount = useMemo(() => readGuestData().history.length, []);
  const [confirmClear, setConfirmClear] = useState(false);
  const [imported, setImported] = useState(false);

  return (
    <SectionCard title={t('settings.data')}>
      <ActionRow label={t('settings.exportTitle')} description={t('settings.exportDesc')}>
        <button
          type="button"
          onClick={() =>
            downloadText(
              `principia-${user.username}-${new Date().toISOString().slice(0, 10)}.json`,
              JSON.stringify({ exportedAt: new Date().toISOString(), user, history, progress }, null, 2)
            )
          }
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          {t('settings.exportBtn')}
        </button>
      </ActionRow>
      <ActionRow
        label={t('settings.importTitle')}
        description={guestCount > 0 ? t('settings.importDesc', { n: guestCount }) : t('settings.importNone')}
      >
        <button
          type="button"
          disabled={guestCount === 0 || imported}
          onClick={() => {
            const n = onImportGuest();
            setImported(true);
            toast.push(t('auth.importedGuest', { n }), 'success');
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-50"
        >
          <Upload className="h-4 w-4" aria-hidden="true" />
          {t('settings.importBtn')}
        </button>
      </ActionRow>
      <ActionRow label={t('settings.clearTitle')} description={t('settings.clearDesc')}>
        {confirmClear ? (
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-900">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="flex-1">{t('settings.clearConfirm')}</span>
            <button type="button" onClick={() => setConfirmClear(false)} className="rounded-md px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-white">
              {t('common.cancel')}
            </button>
            <button
              type="button"
              onClick={() => {
                onClearHistory();
                setConfirmClear(false);
                toast.push(t('settings.cleared'), 'info');
              }}
              className="rounded-md bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700"
            >
              {t('settings.clearBtn')}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            {t('settings.clearBtn')}
          </button>
        )}
      </ActionRow>
    </SectionCard>
  );
};

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

const SECTIONS: Array<{ id: SettingsSection; labelKey: TKey; Icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'basic', labelKey: 'settings.basicInfo', Icon: UserRound },
  { id: 'account', labelKey: 'settings.account', Icon: KeyRound },
  { id: 'learning', labelKey: 'settings.learning', Icon: BookOpen },
  { id: 'data', labelKey: 'settings.data', Icon: Database },
];

export const SettingsView: React.FC<SettingsViewProps> = ({
  section,
  onSectionChange,
  history,
  progress,
  onImportGuest,
  onClearHistory,
}) => {
  const { t } = useI18n();
  const auth = useAuth();
  const user = auth.user;

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [section]);

  if (auth.status === 'loading') {
    return (
      <div className="flex justify-center py-24 text-slate-400">
        <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
            <UserRound className="h-7 w-7" aria-hidden="true" />
          </span>
          <h1 className="font-display text-2xl font-semibold text-slate-950">{t('settings.guestTitle')}</h1>
          <p className="text-sm text-slate-600">{t('settings.guestDesc')}</p>
          <div className="flex justify-center gap-2 pt-2">
            <button type="button" onClick={() => auth.openAuth('login')} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50">
              {t('nav.login')}
            </button>
            <button type="button" onClick={() => auth.openAuth('register')} className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800">
              {t('nav.signup')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-8 sm:px-6 sm:py-10">
      <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-[240px_1fr]">
        <aside className="space-y-4 md:sticky md:top-24">
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <Avatar name={user.profile.displayName || user.username} imageUrl={user.profile.avatarDataUrl} color={user.profile.avatarColor} size={44} />
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-slate-950">{friendlyName(user)}</div>
              <div className="truncate text-xs text-slate-500">@{user.username}</div>
            </div>
          </div>
          <nav aria-label={t('settings.navAria')} className="overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5">
            {SECTIONS.map(({ id, labelKey, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => onSectionChange(id)}
                aria-current={section === id ? 'page' : undefined}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                  section === id ? 'bg-slate-100 font-semibold text-slate-950' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
                }`}
              >
                <Icon className={`h-4 w-4 ${section === id ? 'text-blue-700' : 'text-slate-400'}`} aria-hidden="true" />
                {t(labelKey)}
              </button>
            ))}
          </nav>
        </aside>

        <div className="min-w-0 space-y-6">
          <h1 className="font-display text-2xl font-semibold text-slate-950 sm:text-3xl">
            {t(SECTIONS.find((s) => s.id === section)!.labelKey)}
          </h1>
          {section === 'basic' && <BasicInfoSection user={user} />}
          {section === 'account' && <AccountSection user={user} />}
          {section === 'learning' && <LearningSection user={user} />}
          {section === 'data' && (
            <DataSection user={user} history={history} progress={progress} onImportGuest={onImportGuest} onClearHistory={onClearHistory} />
          )}
        </div>
      </div>
    </div>
  );
};
