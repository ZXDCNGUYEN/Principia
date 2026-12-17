import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, ArrowBigDown, ArrowBigUp, CheckCircle2, Eye, MessageSquare, MessagesSquare, Plus, Search, Trash2 } from 'lucide-react';
import { useI18n } from '../i18n/core';
import { useAuth } from '../auth/AuthContext';
import { MathText } from './MathText';
import { errText, SignInPrompt, timeAgo, useApi, UserChip, type PubUser } from '../community/shared';

interface Summary { id: string; title: string; subject: string; at: string; author: PubUser; score: number; answers: number; solved: boolean; views: number; excerpt: string }
interface Detail { post: Summary & { body: string; myVote: number; mine: boolean }; answers: Array<{ id: string; body: string; at: string; author: PubUser; score: number; accepted: boolean; myVote: number; mine: boolean }>; canModerate: boolean }

const SUBJ: Record<string, [string, string]> = { math: ['Toán', 'Math'], physics: ['Vật lý', 'Physics'], chemistry: ['Hóa học', 'Chemistry'], cs: ['Tin học', 'CS'], ai: ['AI', 'AI'], other: ['Khác', 'Other'] };

const VoteBox: React.FC<{ score: number; my: number; onVote: (v: 1 | -1) => void; vi: boolean }> = ({ score, my, onVote, vi }) => (
  <div className="flex flex-col items-center gap-0.5 text-slate-500">
    <button type="button" onClick={() => onVote(1)} aria-label={vi ? 'Bình chọn hay' : 'Upvote'} className={`rounded p-0.5 hover:bg-slate-100 ${my === 1 ? 'text-blue-600' : ''}`}><ArrowBigUp className="h-6 w-6" fill={my === 1 ? 'currentColor' : 'none'} /></button>
    <span className="text-sm font-semibold text-slate-900">{score}</span>
    <button type="button" onClick={() => onVote(-1)} aria-label={vi ? 'Bình chọn chưa hay' : 'Downvote'} className={`rounded p-0.5 hover:bg-slate-100 ${my === -1 ? 'text-rose-600' : ''}`}><ArrowBigDown className="h-6 w-6" fill={my === -1 ? 'currentColor' : 'none'} /></button>
  </div>
);

export const ForumView: React.FC<{ postId?: string; onOpen: (id?: string) => void; onOpenProfile: (u: string) => void }> = ({ postId, onOpen, onOpenProfile }) => {
  const { lang } = useI18n();
  const vi = lang === 'vi';
  const auth = useAuth();
  const api = useApi();
  const [posts, setPosts] = useState<Summary[]>([]);
  const [q, setQ] = useState('');
  const [subject, setSubject] = useState('');
  const [sort, setSort] = useState('new');
  const [detail, setDetail] = useState<Detail | null>(null);
  const [composing, setComposing] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [newSubject, setNewSubject] = useState('math');
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const loadList = useCallback(() => {
    const p = new URLSearchParams({ sort, ...(q ? { q } : {}), ...(subject ? { subject } : {}) });
    api<{ posts: Summary[] }>(`/api/forum?${p}`).then((r) => setPosts(r.posts)).catch(() => setPosts([]));
  }, [sort, q, subject]); // eslint-disable-line react-hooks/exhaustive-deps
  const loadDetail = useCallback(() => {
    if (!postId) return;
    api<Detail>(`/api/forum/${postId}`).then(setDetail).catch(() => setDetail(null));
  }, [postId]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!postId) loadList(); }, [postId, loadList]);
  useEffect(() => { setDetail(null); setError(''); loadDetail(); }, [loadDetail]);

  const run = async (fn: () => Promise<unknown>, after?: () => void) => {
    setBusy(true); setError('');
    try { await fn(); after?.(); } catch (e) { setError(errText(e, vi)); } finally { setBusy(false); }
  };

  if (postId) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <button type="button" onClick={() => onOpen()} className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-blue-700"><ArrowLeft className="h-4 w-4" />{vi ? 'Tất cả câu hỏi' : 'All questions'}</button>
        {!detail ? <p className="text-sm text-slate-500">{vi ? 'Đang tải…' : 'Loading…'}</p> : (
          <>
            <article className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5">
              <VoteBox vi={vi} score={detail.post.score} my={detail.post.myVote} onVote={(v) => void run(() => api(`/api/forum/${postId}/vote`, { body: { value: v } }), loadDetail)} />
              <div className="min-w-0 flex-1">
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{SUBJ[detail.post.subject]?.[vi ? 0 : 1]}</span>
                <h1 className="mt-2 font-display text-2xl font-semibold text-slate-950">{detail.post.title}</h1>
                <div className="mt-3 text-slate-800"><MathText text={detail.post.body} /></div>
                <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                  <UserChip u={detail.post.author} onOpen={onOpenProfile} /><span>{timeAgo(detail.post.at, vi)}</span><span className="inline-flex items-center gap-1"><Eye className="h-3.5 w-3.5" />{detail.post.views}</span>
                  {(detail.post.mine || detail.canModerate) && <button type="button" onClick={() => void run(() => api(`/api/forum/${postId}`, { method: 'DELETE' }), () => onOpen())} className="inline-flex items-center gap-1 text-rose-600 hover:underline"><Trash2 className="h-3.5 w-3.5" />{vi ? 'Xoá câu hỏi' : 'Delete'}</button>}
                </div>
              </div>
            </article>
            <h2 className="mb-3 mt-6 text-sm font-semibold text-slate-950">{detail.answers.length} {vi ? 'câu trả lời' : 'answers'}</h2>
            <div className="space-y-3">
              {detail.answers.map((a) => (
                <div key={a.id} className={`flex gap-4 rounded-2xl border bg-white p-4 ${a.accepted ? 'border-emerald-300 ring-1 ring-emerald-200' : 'border-slate-200'}`}>
                  <div className="flex flex-col items-center gap-2">
                    <VoteBox vi={vi} score={a.score} my={a.myVote} onVote={(v) => void run(() => api(`/api/forum/${postId}/vote`, { body: { value: v, answerId: a.id } }), loadDetail)} />
                    {(detail.post.mine || detail.canModerate) ? (
                      <button type="button" title={vi ? 'Chọn là câu trả lời hay nhất' : 'Accept'} onClick={() => void run(() => api(`/api/forum/${postId}/accept`, { body: { answerId: a.id } }), loadDetail)} className={a.accepted ? 'text-emerald-600' : 'text-slate-300 hover:text-emerald-500'}><CheckCircle2 className="h-6 w-6" /></button>
                    ) : a.accepted && <CheckCircle2 className="h-6 w-6 text-emerald-600" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    {a.accepted && <p className="mb-1 text-xs font-semibold text-emerald-700">{vi ? '✓ Câu trả lời hay nhất' : '✓ Accepted answer'}</p>}
                    <MathText text={a.body} />
                    <div className="mt-3 flex items-center gap-3 text-xs text-slate-500"><UserChip u={a.author} onOpen={onOpenProfile} size={20} /><span>{timeAgo(a.at, vi)}</span>
                      {(a.mine || detail.canModerate) && <button type="button" onClick={() => void run(() => api(`/api/forum/${postId}?answer=${a.id}`, { method: 'DELETE' }), loadDetail)} className="text-rose-600 hover:underline">{vi ? 'Xoá' : 'Delete'}</button>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6">
              {auth.user ? (
                <form onSubmit={(e) => { e.preventDefault(); void run(() => api(`/api/forum/${postId}/answers`, { body: { body: answer } }), () => { setAnswer(''); loadDetail(); }); }} className="rounded-2xl border border-slate-200 bg-white p-4">
                  <label className="mb-2 block text-sm font-semibold text-slate-950" htmlFor="ans">{vi ? 'Câu trả lời của bạn' : 'Your answer'}</label>
                  <textarea id="ans" value={answer} onChange={(e) => setAnswer(e.target.value)} rows={5} maxLength={8000} placeholder={vi ? 'Giải thích từng bước. Hỗ trợ $công thức$ và ```code```.' : 'Explain step by step. Supports $math$ and ```code```.'} className="w-full rounded-xl border border-slate-300 p-3 text-sm" />
                  {error && <p className="mt-2 text-sm text-rose-600" role="alert">{error}</p>}
                  <button type="submit" disabled={busy || answer.trim().length < 2} className="mt-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{vi ? 'Gửi câu trả lời' : 'Post answer'}</button>
                </form>
              ) : <SignInPrompt vi={vi} text={vi ? 'Đăng nhập để trả lời và bình chọn.' : 'Sign in to answer and vote.'} />}
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-3 font-display text-3xl font-semibold tracking-tight text-slate-950"><MessagesSquare className="h-7 w-7 text-blue-600" aria-hidden="true" />{vi ? 'Hỏi đáp' : 'Q&A forum'}</h1>
          <p className="mt-1 text-sm text-slate-600">{vi ? 'Đặt câu hỏi, viết lời giải, bình chọn câu trả lời hay nhất. Khác với khung chat, bài ở đây được giữ lại để mọi người tìm đọc.' : 'Ask, answer and vote. Unlike chat, posts stay searchable.'}</p>
        </div>
        <button type="button" onClick={() => (auth.user ? setComposing((c) => !c) : auth.openAuth('login'))} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"><Plus className="h-4 w-4" />{vi ? 'Đặt câu hỏi' : 'Ask a question'}</button>
      </div>

      {composing && (
        <form onSubmit={(e) => { e.preventDefault(); void run(() => api<{ id: string }>('/api/forum', { body: { title, body, subject: newSubject } }).then((r) => { setComposing(false); setTitle(''); setBody(''); onOpen(r.id); })); }} className="mb-6 space-y-3 rounded-2xl border border-blue-200 bg-white p-5">
          <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={160} placeholder={vi ? 'Tiêu đề: tóm tắt câu hỏi (ít nhất 8 ký tự)' : 'Title'} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={6} maxLength={8000} placeholder={vi ? 'Nội dung: đề bài, bạn đã thử gì, kẹt ở đâu. Hỗ trợ $công thức$ và ```code```.' : 'Details'} className="w-full rounded-xl border border-slate-300 p-3 text-sm" />
          <div className="flex flex-wrap items-center gap-2">
            {Object.entries(SUBJ).map(([k, [v, e]]) => <button key={k} type="button" onClick={() => setNewSubject(k)} className={`rounded-full px-3 py-1 text-xs ${newSubject === k ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'}`}>{vi ? v : e}</button>)}
            <button type="submit" disabled={busy} className="ml-auto rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{vi ? 'Đăng' : 'Post'}</button>
          </div>
          {error && <p className="text-sm text-rose-600" role="alert">{error}</p>}
        </form>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <label className="relative min-w-[220px] flex-1"><Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={vi ? 'Tìm câu hỏi…' : 'Search…'} className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm" /></label>
        <select value={subject} onChange={(e) => setSubject(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm"><option value="">{vi ? 'Mọi môn' : 'All subjects'}</option>{Object.entries(SUBJ).map(([k, [v, e]]) => <option key={k} value={k}>{vi ? v : e}</option>)}</select>
        <div className="inline-flex rounded-xl bg-slate-100 p-1 text-sm">{[['new', vi ? 'Mới nhất' : 'Newest'], ['top', vi ? 'Nhiều vote' : 'Top'], ['unanswered', vi ? 'Chưa trả lời' : 'Unanswered']].map(([k, l]) => <button key={k} type="button" onClick={() => setSort(k)} className={`rounded-lg px-3 py-1 ${sort === k ? 'bg-white shadow-sm' : 'text-slate-600'}`}>{l}</button>)}</div>
      </div>

      {posts.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">{vi ? 'Chưa có câu hỏi nào. Hãy là người đầu tiên!' : 'No questions yet.'}</p>
      ) : (
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {posts.map((p) => (
            <li key={p.id}>
              <button type="button" onClick={() => onOpen(p.id)} className="flex w-full gap-4 p-4 text-left hover:bg-slate-50">
                <div className="hidden w-20 shrink-0 space-y-1 text-center text-xs text-slate-500 sm:block">
                  <p><span className="block text-base font-semibold text-slate-900">{p.score}</span>vote</p>
                  <p className={`rounded-md py-0.5 ${p.solved ? 'bg-emerald-600 text-white' : p.answers ? 'border border-emerald-500 text-emerald-700' : ''}`}>{p.answers} {vi ? 'trả lời' : 'ans'}</p>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-slate-950">{p.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-sm text-slate-600">{p.excerpt}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span className="rounded-full bg-slate-100 px-2 py-0.5">{SUBJ[p.subject]?.[vi ? 0 : 1]}</span>
                    <span>{p.author.displayName}</span><span>{timeAgo(p.at, vi)}</span>
                    <span className="inline-flex items-center gap-1 sm:hidden"><MessageSquare className="h-3 w-3" />{p.answers}</span>
                  </div>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default ForumView;
