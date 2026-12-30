import React, { useState } from 'react';
import { Check, Share2 } from 'lucide-react';

/** Share button for a public profile link. */
export const ShareProfileButton: React.FC<{ username: string; vi: boolean }> = ({ username, vi }) => {
  const [copied, setCopied] = useState(false);
  const url = `${window.location.origin}/#profile/${encodeURIComponent(username)}`;
  const share = async () => {
    const nav = navigator as Navigator & { share?: (d: { title: string; url: string }) => Promise<void> };
    if (nav.share) {
      try { await nav.share({ title: `${username} · Principia`, url }); return; } catch { /* fall back to copy */ }
    }
    await navigator.clipboard?.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };
  return (
    <button type="button" onClick={() => void share()} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
      {copied ? <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" /> : <Share2 className="h-4 w-4" aria-hidden="true" />}
      {copied ? (vi ? 'Đã chép link' : 'Link copied') : vi ? 'Chia sẻ hồ sơ' : 'Share profile'}
    </button>
  );
};
