import React, { useState } from 'react';
import { Download, X } from 'lucide-react';
import { useI18n } from '../i18n/core';
import { useInstallPrompt } from '../pwa';

const KEY = 'principia_install_dismissed_v1';

export const InstallBanner: React.FC = () => {
  const { lang } = useI18n();
  const install = useInstallPrompt();
  const [hidden, setHidden] = useState(() => {
    try { return localStorage.getItem(KEY) === '1'; } catch { return false; }
  });
  if (!install || hidden) return null;
  const vi = lang === 'vi';
  const dismiss = () => {
    setHidden(true);
    try { localStorage.setItem(KEY, '1'); } catch { /* ignore */ }
  };
  return (
    <div className="fixed bottom-4 left-4 z-40 flex max-w-sm items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 pr-2 shadow-lg" role="dialog" aria-label={vi ? 'Cài ứng dụng' : 'Install app'}>
      <img src="/icon-192.png" alt="" className="h-10 w-10 rounded-xl" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-950">{vi ? 'Cài Principia như một ứng dụng' : 'Install Principia as an app'}</p>
        <p className="text-xs text-slate-600">{vi ? 'Mở nhanh từ màn hình chính, xem bài đã mở cả khi mất mạng.' : 'Open it from your home screen, even offline.'}</p>
      </div>
      <button type="button" onClick={() => void install()} className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700">
        <Download className="h-3.5 w-3.5" aria-hidden="true" />{vi ? 'Cài' : 'Install'}
      </button>
      <button type="button" onClick={dismiss} className="rounded-md p-1 text-slate-400 hover:bg-slate-100" aria-label={vi ? 'Đóng' : 'Close'}><X className="h-4 w-4" /></button>
    </div>
  );
};

export default InstallBanner;

/** Footer button: download every page and lecture so the site works offline. */
export const OfflineButton: React.FC = () => {
  const { lang } = useI18n();
  const vi = lang === 'vi';
  const [state, setState] = useState<string>('');
  if (!('serviceWorker' in navigator)) return null;
  const go = async () => {
    const reg = await navigator.serviceWorker.ready.catch(() => null);
    if (!reg?.active) { setState(vi ? 'Trình duyệt chưa sẵn sàng, tải lại trang rồi thử lại.' : 'Reload and try again.'); return; }
    setState(vi ? 'Đang tải…' : 'Downloading…');
    const onMsg = (e: MessageEvent) => {
      const d = e.data as { type?: string; done?: number; total?: number };
      if (d.type === 'cache-progress') setState(`${vi ? 'Đang tải' : 'Downloading'} ${d.done}/${d.total}`);
      if (d.type === 'cache-done') { setState(vi ? '✓ Đã tải xong, học được cả khi mất mạng' : '✓ Ready offline'); navigator.serviceWorker.removeEventListener('message', onMsg); }
      if (d.type === 'cache-error') { setState(vi ? 'Tải lỗi, thử lại sau.' : 'Failed.'); navigator.serviceWorker.removeEventListener('message', onMsg); }
    };
    navigator.serviceWorker.addEventListener('message', onMsg);
    reg.active.postMessage({ type: 'cache-all' });
  };
  return (
    <button type="button" onClick={() => void go()} className="inline-flex items-center gap-1 hover:text-blue-700">
      <Download className="h-3.5 w-3.5" aria-hidden="true" />{state || (vi ? 'Tải để học offline' : 'Save for offline')}
    </button>
  );
};
