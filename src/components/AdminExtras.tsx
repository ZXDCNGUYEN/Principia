import React, { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { MathText } from './MathText';

const box = 'rounded-2xl border border-slate-200 bg-white p-5';
const input = 'w-full rounded-lg border border-slate-200 px-3 py-2 text-sm';
const btn = 'inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40';

function useReq() {
  const { authRequest } = useAuth();
  return authRequest;
}
const errOf = (e: unknown) => (e as { code?: string })?.code ?? 'error';

/* ------------------------------------------------------------------ */
/* Custom code problems                                                */
/* ------------------------------------------------------------------ */
interface Row { id: string; title: { vi: string }; difficulty: string; tests: number; createdAt: string; by: string }
const EMPTY = { id: '', difficulty: 'easy', titleVi: '', titleEn: '', statementVi: '', inputVi: '', outputVi: '', limits: '', tags: '', lecture: '', editorialVi: '', tests: '', checker: 'exact', subtasks: '' };

/** "30: 1-3; 70: 4-10" (1-based test numbers) -> subtasks. */
function parseSubtasks(raw: string) {
  return raw.split(';').map((part) => {
    const [pts, rng] = part.split(':');
    const tests: number[] = [];
    for (const r of (rng ?? '').split(',')) {
      const [a, b] = r.split('-').map((x) => Number(x.trim()));
      if (Number.isInteger(a)) for (let i = a; i <= (Number.isInteger(b) ? b : a); i++) tests.push(i - 1);
    }
    return { points: Number(pts), tests };
  }).filter((x) => x.points > 0 && x.tests.length);
}
function formatSubtasks(st?: Array<{ points: number; tests: number[] }>) {
  return (st ?? []).map((x) => `${x.points}: ${x.tests.map((i) => i + 1).join(',')}`).join('; ');
}

/** Tests are written as blocks separated by a line "===", each block "input" then a line "---" then "output". */
function parseTests(raw: string) {
  return raw.split(/^===\s*$/m).map((b) => b.split(/^---\s*$/m)).filter((p) => p.length === 2)
    .map(([i, o]) => ({ stdin: i.replace(/^\n/, ''), expectedOutput: o.replace(/^\n/, '') }));
}
function formatTests(tests: Array<{ stdin: string; expectedOutput: string }>) {
  return tests.map((t) => `${t.stdin}---\n${t.expectedOutput}`).join('===\n');
}

interface Prop { id: string; username: string; at: string; status: string; note?: string; problemId?: string; title?: string; tests?: number; body?: { id: string; title: { vi: string }; statement: { vi: string } } }

export const AdminProblems: React.FC<{ vi: boolean; mode?: 'admin' | 'propose' }> = ({ vi, mode = 'admin' }) => {
  const req = useReq();
  const propose = mode === 'propose';
  const [rows, setRows] = useState<Row[]>([]);
  const [props, setProps] = useState<Prop[]>([]);
  const [f, setF] = useState(EMPTY);
  const [msg, setMsg] = useState('');
  const [editing, setEditing] = useState(false);
  const load = useCallback(() => {
    if (propose) { req<{ items: Prop[] }>('/api/practice/proposals/mine').then((r) => setProps(r.items)).catch(() => undefined); return; }
    req<{ problems: Row[] }>('/api/admin/code-problems').then((r) => setRows(r.problems)).catch(() => undefined);
    req<{ items: Prop[] }>('/api/admin/proposals').then((r) => setProps(r.items)).catch(() => undefined);
  }, [req, propose]);
  const decide = async (id: string, action: 'approve' | 'reject') => {
    const note = action === 'reject' ? window.prompt(vi ? 'Lý do từ chối (tuỳ chọn):' : 'Reason (optional):') ?? '' : '';
    try { await req(`/api/admin/proposals/${id}`, { method: 'POST', body: { action, note } }); load(); } catch (e) { setMsg(errOf(e)); }
  };
  useEffect(load, [load]);
  const tests = parseTests(f.tests);
  const save = async () => {
    setMsg('');
    try {
      await req(propose ? '/api/practice/proposals' : '/api/admin/code-problems', {
        method: 'POST',
        body: {
          id: f.id, difficulty: f.difficulty, title: { vi: f.titleVi, en: f.titleEn }, statement: { vi: f.statementVi }, input: { vi: f.inputVi }, output: { vi: f.outputVi },
          limits: f.limits, tags: f.tags.split(',').map((x) => x.trim()).filter(Boolean), lecture: f.lecture, editorial: { vi: f.editorialVi }, tests, checker: f.checker, subtasks: parseSubtasks(f.subtasks),
        },
      });
      setMsg(propose ? (vi ? 'Đã gửi đề. Admin sẽ duyệt rồi đưa lên Bài tập.' : 'Sent for review.') : (vi ? 'Đã lưu. Bài đã xuất hiện trong Bài tập.' : 'Saved.'));
      setF(EMPTY); setEditing(false); load();
    } catch (e) {
      const c = errOf(e);
      setMsg(({ bad_id: 'Mã bài chỉ gồm chữ thường, số và dấu gạch (ví dụ: tong-hai-so).', id_taken: 'Mã bài trùng với bài có sẵn.', missing_text: 'Cần tên bài và đề bài.', no_tests: 'Cần ít nhất một test.', too_many_pending: 'Bạn đang có 5 đề chờ duyệt, đợi admin duyệt rồi gửi tiếp.', auth_required: 'Cần đăng nhập để gửi đề.' } as Record<string, string>)[c] ?? c);
    }
  };
  const edit = async (id: string) => {
    const r = await req<{ problem: { id: string; difficulty: string; title: { vi: string; en: string }; statement: { vi: string }; input: { vi: string }; output: { vi: string }; limits: string; tags: string[]; lecture?: string; editorial?: { vi: string }; checker?: string; subtasks?: Array<{ points: number; tests: number[] }> }; tests: Array<{ stdin: string; expectedOutput: string }> }>(`/api/admin/code-problems/${id}`);
    const p = r.problem;
    setF({ id: p.id, difficulty: p.difficulty, titleVi: p.title.vi, titleEn: p.title.en, statementVi: p.statement.vi, inputVi: p.input.vi, outputVi: p.output.vi, limits: p.limits, tags: p.tags.join(', '), lecture: p.lecture ?? '', editorialVi: p.editorial?.vi ?? '', tests: formatTests(r.tests), checker: p.checker ?? 'exact', subtasks: formatSubtasks(p.subtasks) });
    setEditing(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const del = async (id: string) => {
    if (!window.confirm(vi ? `Xoá bài ${id}?` : `Delete ${id}?`)) return;
    await req(`/api/admin/code-problems/${id}`, { method: 'DELETE' }).catch(() => undefined);
    load();
  };
  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_420px]">
      <section className={box}>
        <h3 className="font-semibold text-slate-950">{editing ? (vi ? `Sửa bài ${f.id}` : `Edit ${f.id}`) : propose ? (vi ? 'Gửi đề cho cộng đồng (admin sẽ duyệt)' : 'Propose a problem') : vi ? 'Thêm bài code mới' : 'Add a code problem'}</h3>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <input className={input} placeholder={vi ? 'Mã bài (vd: tong-hai-so)' : 'id'} value={f.id} onChange={set('id')} disabled={editing} />
          <select className={input} value={f.difficulty} onChange={set('difficulty')}><option value="easy">easy</option><option value="medium">medium</option><option value="hard">hard</option></select>
          <input className={input} placeholder={vi ? 'Tên bài (tiếng Việt)' : 'Title (vi)'} value={f.titleVi} onChange={set('titleVi')} />
          <input className={input} placeholder={vi ? 'Tên bài (tiếng Anh, không bắt buộc)' : 'Title (en)'} value={f.titleEn} onChange={set('titleEn')} />
        </div>
        <textarea className={`${input} mt-2`} rows={5} placeholder={vi ? 'Đề bài (hỗ trợ $toán$)' : 'Statement'} value={f.statementVi} onChange={set('statementVi')} />
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          <textarea className={input} rows={2} placeholder={vi ? 'Dữ liệu vào' : 'Input'} value={f.inputVi} onChange={set('inputVi')} />
          <textarea className={input} rows={2} placeholder={vi ? 'Kết quả ra' : 'Output'} value={f.outputVi} onChange={set('outputVi')} />
          <input className={input} placeholder={vi ? 'Giới hạn, vd: n ≤ 10^5' : 'Limits'} value={f.limits} onChange={set('limits')} />
          <input className={input} placeholder={vi ? 'Thẻ, cách nhau dấu phẩy' : 'Tags'} value={f.tags} onChange={set('tags')} />
        </div>
        <textarea className={`${input} mt-2`} rows={3} placeholder={vi ? 'Lời giải tham khảo (editorial)' : 'Editorial'} value={f.editorialVi} onChange={set('editorialVi')} />
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          <label className="text-xs text-slate-600">{vi ? 'Cách so kết quả (checker)' : 'Checker'}
            <select className={input} value={f.checker} onChange={set('checker')}>
              <option value="exact">{vi ? 'Khớp chính xác' : 'Exact'}</option>
              <option value="tokens">{vi ? 'Bỏ qua khoảng trắng / xuống dòng' : 'Tokens'}</option>
              <option value="yesno">{vi ? 'Không phân biệt hoa thường (YES/yes)' : 'Case-insensitive'}</option>
              <option value="float:1e-6">{vi ? 'Số thực, sai số 1e-6' : 'Float 1e-6'}</option>
              <option value="float:1e-4">{vi ? 'Số thực, sai số 1e-4' : 'Float 1e-4'}</option>
              <option value="unordered">{vi ? 'Nhiều đáp án: các số theo thứ tự bất kỳ' : 'Any order (tokens)'}</option>
              <option value="lines-unordered">{vi ? 'Nhiều đáp án: các dòng theo thứ tự bất kỳ' : 'Any order (lines)'}</option>
            </select>
          </label>
          <label className="text-xs text-slate-600">{vi ? 'Subtask (để trống = chỉ AC/WA). Vd: 30: 1-3; 70: 4-10' : 'Subtasks, e.g. 30: 1-3; 70: 4-10'}
            <input className={input} value={f.subtasks} onChange={set('subtasks')} placeholder="30: 1-3; 70: 4-10" />
          </label>
        </div>
        <p className="mt-3 text-xs text-slate-500">{vi ? 'Test: mỗi test gồm phần input, một dòng "---", rồi output. Ngăn cách các test bằng một dòng "===". Test đầu tiên là ví dụ công khai.' : 'Tests: input, a line "---", output; separate tests with a line "===". The first test is public.'}</p>
        <textarea className={`${input} mt-1 font-mono`} rows={8} placeholder={'1 2\n---\n3\n===\n5 7\n---\n12'} value={f.tests} onChange={set('tests')} />
        <p className="mt-1 text-xs text-slate-500">{vi ? `Đã nhận ${tests.length} test` : `${tests.length} tests`}</p>
        {msg && <p className="mt-2 text-sm text-blue-800">{msg}</p>}
        <div className="mt-3 flex gap-2">
          <button type="button" onClick={() => void save()} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"><Plus className="mr-1 inline h-4 w-4" />{propose ? (vi ? 'Gửi đề' : 'Submit') : vi ? 'Lưu bài' : 'Save'}</button>
          {editing && <button type="button" onClick={() => { setF(EMPTY); setEditing(false); }} className={btn}>{vi ? 'Huỷ' : 'Cancel'}</button>}
        </div>
      </section>
      {propose ? (
        <section className={box}>
          <h3 className="font-semibold text-slate-950">{vi ? 'Đề bạn đã gửi' : 'Your proposals'}</h3>
          {!props.length && <p className="mt-2 text-sm text-slate-500">{vi ? 'Chưa gửi đề nào.' : 'None yet.'}</p>}
          <ul className="mt-2 divide-y divide-slate-100">
            {props.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                <span><b>{p.title}</b> <span className="font-mono text-xs text-slate-500">{p.problemId}</span>{p.note && <span className="block text-xs text-slate-500">{p.note}</span>}</span>
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${p.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : p.status === 'rejected' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'}`}>{p.status === 'approved' ? (vi ? 'Đã duyệt' : 'Approved') : p.status === 'rejected' ? (vi ? 'Từ chối' : 'Rejected') : (vi ? 'Chờ duyệt' : 'Pending')}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : (<>
      <section className={box}>
        <h3 className="font-semibold text-slate-950">{vi ? `Đề người dùng gửi, chờ duyệt (${props.length})` : `Pending proposals (${props.length})`}</h3>
        {!props.length && <p className="mt-2 text-sm text-slate-500">{vi ? 'Không có đề nào chờ duyệt.' : 'Nothing pending.'}</p>}
        <ul className="mt-2 divide-y divide-slate-100">
          {props.map((p) => (
            <li key={p.id} className="py-2 text-sm">
              <details>
                <summary className="flex cursor-pointer items-center justify-between gap-2">
                  <span><b>{p.body?.title.vi}</b> <span className="font-mono text-xs text-slate-500">{p.body?.id} · {p.tests} test · {vi ? 'gửi bởi' : 'by'} {p.username}</span></span>
                  <span className="flex gap-1">
                    <button type="button" className={btn} onClick={(e) => { e.preventDefault(); void decide(p.id, 'approve'); }}>{vi ? 'Duyệt' : 'Approve'}</button>
                    <button type="button" className={btn} onClick={(e) => { e.preventDefault(); void decide(p.id, 'reject'); }}>{vi ? 'Từ chối' : 'Reject'}</button>
                  </span>
                </summary>
                <MathText text={p.body?.statement.vi ?? ''} className="mt-2 text-slate-700" />
              </details>
            </li>
          ))}
        </ul>
      </section>
      <section className={box}>
        <h3 className="font-semibold text-slate-950">{vi ? `Bài do admin thêm (${rows.length})` : `Custom problems (${rows.length})`}</h3>
        {!rows.length && <p className="mt-2 text-sm text-slate-500">{vi ? 'Chưa có bài nào.' : 'None yet.'}</p>}
        <ul className="mt-2 divide-y divide-slate-100">
          {rows.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-2 py-2 text-sm">
              <span><span className="font-semibold">{r.title.vi}</span><span className="block font-mono text-xs text-slate-500">{r.id} · {r.difficulty} · {r.tests} test · {r.by}</span></span>
              <span className="flex gap-1">
                <button type="button" className={btn} onClick={() => void edit(r.id)}><Pencil className="h-3.5 w-3.5" /></button>
                <button type="button" className={btn} onClick={() => void del(r.id)}><Trash2 className="h-3.5 w-3.5 text-rose-600" /></button>
              </span>
            </li>
          ))}
        </ul>
      </section>
      </>)}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* AI usage                                                            */
/* ------------------------------------------------------------------ */
interface AiStats { total: number; errors: number; days: Array<{ day: string; calls: number; errors: number }>; byKind: Record<string, number>; topUsers: Array<{ username: string; calls: number }>; recentErrors: Array<{ ts: string; path: string; detail: string; username: string | null }> }
const KIND: Record<string, string> = { ai_tutor: 'Chat AI', ai_generate: 'Sinh bài luyện tập', ai_ask: 'Hỏi AI trong bài giảng', ai_exercise: 'Sinh bài tập', ai_grade: 'Chấm bài tập', ai_roadmap: 'Lộ trình AI' };

export const AdminAiStats: React.FC<{ vi: boolean }> = ({ vi }) => {
  const req = useReq();
  const [s, setS] = useState<AiStats | null>(null);
  const [check, setCheck] = useState<{ ok: boolean; model?: string; models?: string[]; ms?: number; error?: string; chats?: Array<{ at: string; model: string; firstMs: number; totalMs: number; deep: boolean }> } | null>(null);
  const [checking, setChecking] = useState(false);
  useEffect(() => { req<AiStats>('/api/admin/ai-stats').then(setS).catch(() => undefined); }, [req]);
  const runCheck = async () => {
    setChecking(true);
    try { setCheck(await req('/api/admin/ai-check')); } catch (e) { setCheck({ ok: false, error: errOf(e) }); } finally { setChecking(false); }
  };
  if (!s) return <p className="text-sm text-slate-500">…</p>;
  const max = Math.max(1, ...s.days.map((d) => d.calls + d.errors));
  const kinds = Object.entries(s.byKind).sort((a, b) => b[1] - a[1]);
  return (
    <div className="space-y-5">
      <section className={box}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold text-slate-950">{vi ? 'Kiểm tra kết nối Gemini' : 'Gemini connection check'}</h3>
            <p className="text-sm text-slate-600">{vi ? 'Gửi một câu hỏi rất ngắn tới Gemini bằng khoá trên máy chủ để xem AI có chạy không.' : 'Sends a tiny request with the server key.'}</p>
          </div>
          <button type="button" disabled={checking} onClick={() => void runCheck()} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">{checking ? '…' : vi ? 'Kiểm tra ngay' : 'Run check'}</button>
        </div>
        {check && (
          <div className={`mt-3 rounded-xl p-3 text-sm ${check.ok ? 'bg-emerald-50 text-emerald-900' : 'bg-rose-50 text-rose-900'}`}>
            {check.ok ? (vi ? `AI hoạt động bình thường với mô hình ${check.model} (${check.ms} ms).` : `OK with ${check.model} (${check.ms} ms).`) : <>{vi ? 'AI đang lỗi: ' : 'Error: '}<span className="font-mono text-xs">{check.error}</span></>}
            {check.models && <p className="mt-1 text-xs opacity-70">{vi ? 'Thứ tự mô hình thử: ' : 'Models tried in order: '}{check.models.join(' → ')}</p>}
            {!!check.chats?.length && (
              <div className="mt-2 text-xs">
                <p className="font-semibold">{vi ? 'Thời gian chờ chữ đầu tiên của các câu chat gần đây' : 'Wait for the first words in recent chats'}</p>
                <ul className="mt-1 space-y-0.5">
                  {check.chats.slice(0, 8).map((x) => <li key={x.at} className="tabular-nums">{new Date(x.at).toLocaleTimeString()} · {(x.firstMs / 1000).toFixed(1)} s ({vi ? 'xong sau' : 'done in'} {(x.totalMs / 1000).toFixed(1)} s) · {x.model}{x.deep ? (vi ? ' · Nghĩ kỹ' : ' · Deep') : ''}</li>)}
                </ul>
              </div>
            )}
          </div>
        )}
      </section>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className={box}><p className="text-xs text-slate-500">{vi ? 'Lượt gọi AI (14 ngày)' : 'AI calls (14 days)'}</p><p className="text-3xl font-semibold">{s.total}</p></div>
        <div className={box}><p className="text-xs text-slate-500">{vi ? 'Lỗi AI' : 'AI errors'}</p><p className="text-3xl font-semibold text-rose-600">{s.errors}</p></div>
        <div className={box}><p className="text-xs text-slate-500">{vi ? 'Tỉ lệ lỗi' : 'Error rate'}</p><p className="text-3xl font-semibold">{s.total + s.errors ? Math.round((100 * s.errors) / (s.total + s.errors)) : 0}%</p></div>
      </div>
      <section className={box}>
        <h3 className="font-semibold text-slate-950">{vi ? 'Theo ngày' : 'Per day'}</h3>
        <div className="mt-4 flex h-40 items-end gap-1.5" role="img" aria-label={vi ? 'Biểu đồ lượt gọi AI theo ngày' : 'AI calls per day'}>
          {s.days.map((d) => (
            <div key={d.day} className="flex flex-1 flex-col items-center gap-1" title={`${d.day}: ${d.calls} / ${d.errors}`}>
              <div className="flex w-full flex-col justify-end" style={{ height: 130 }}>
                <div className="w-full rounded-t bg-rose-400" style={{ height: `${(d.errors / max) * 130}px` }} />
                <div className="w-full bg-blue-500" style={{ height: `${(d.calls / max) * 130}px` }} />
              </div>
              <span className="text-[10px] text-slate-500">{d.day.slice(8)}</span>
            </div>
          ))}
        </div>
      </section>
      <div className="grid gap-5 md:grid-cols-2">
        <section className={box}>
          <h3 className="font-semibold text-slate-950">{vi ? 'Theo tính năng' : 'By feature'}</h3>
          <ul className="mt-2 space-y-1.5 text-sm">{kinds.map(([k, n]) => <li key={k} className="flex justify-between"><span>{vi ? KIND[k] ?? k : k}</span><span className="font-mono">{n}</span></li>)}</ul>
          {!kinds.length && <p className="text-sm text-slate-500">—</p>}
        </section>
        <section className={box}>
          <h3 className="font-semibold text-slate-950">{vi ? 'Người dùng nhiều nhất' : 'Top users'}</h3>
          <ul className="mt-2 space-y-1.5 text-sm">{s.topUsers.map((u, i) => <li key={i} className="flex justify-between"><span>{u.username}</span><span className="font-mono">{u.calls}</span></li>)}</ul>
        </section>
      </div>
      {s.recentErrors.length > 0 && (
        <section className={box}>
          <h3 className="font-semibold text-slate-950">{vi ? 'Lỗi gần đây' : 'Recent errors'}</h3>
          <ul className="mt-2 space-y-1 text-xs font-mono text-slate-600">{s.recentErrors.map((e, i) => <li key={i}>{new Date(e.ts).toLocaleString()} · {e.path} · {e.detail} · {e.username ?? 'guest'}</li>)}</ul>
        </section>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Forum moderation                                                    */
/* ------------------------------------------------------------------ */
interface PostRow { id: string; title: string; subject: string; at: string; answers: number; score: number; author: { username: string; displayName: string } }
export const AdminForum: React.FC<{ vi: boolean }> = ({ vi }) => {
  const req = useReq();
  const [posts, setPosts] = useState<PostRow[]>([]);
  const [open, setOpen] = useState<{ id: string; body: string; answers: Array<{ id: string; body: string; author: { displayName: string } }> } | null>(null);
  const load = useCallback(() => { req<{ posts: PostRow[] }>('/api/forum?sort=new&limit=100').then((r) => setPosts(r.posts)).catch(() => undefined); }, [req]);
  useEffect(load, [load]);
  const del = async (postId: string, answerId?: string) => {
    if (!window.confirm(vi ? 'Xoá nội dung này?' : 'Delete?')) return;
    await req(`/api/forum/${postId}${answerId ? `?answer=${answerId}` : ''}`, { method: 'DELETE' }).catch(() => undefined);
    if (answerId && open) setOpen({ ...open, answers: open.answers.filter((a) => a.id !== answerId) }); else { setOpen(null); load(); }
  };
  const view = async (id: string) => {
    const r = await req<{ post: { id: string; body: string }; answers: Array<{ id: string; body: string; author: { displayName: string } }> }>(`/api/forum/${id}`);
    setOpen({ ...r.post, answers: r.answers });
  };
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section className={box}>
        <h3 className="font-semibold text-slate-950">{vi ? `Câu hỏi gần đây (${posts.length})` : `Recent posts (${posts.length})`}</h3>
        <ul className="mt-2 divide-y divide-slate-100">
          {posts.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-2 py-2 text-sm">
              <button type="button" onClick={() => void view(p.id)} className="min-w-0 text-left hover:text-blue-700">
                <span className="block truncate font-semibold">{p.title}</span>
                <span className="text-xs text-slate-500">{p.author.displayName} · {p.subject} · {p.answers} {vi ? 'trả lời' : 'answers'} · {new Date(p.at).toLocaleDateString()}</span>
              </button>
              <button type="button" className={btn} onClick={() => void del(p.id)}><Trash2 className="h-3.5 w-3.5 text-rose-600" /></button>
            </li>
          ))}
        </ul>
      </section>
      {open && (
        <section className={box}>
          <MathText text={open.body} className="text-sm text-slate-800" />
          <h4 className="mt-4 text-sm font-semibold">{vi ? 'Câu trả lời' : 'Answers'}</h4>
          <ul className="mt-2 space-y-2">
            {open.answers.map((a) => (
              <li key={a.id} className="rounded-lg bg-slate-50 p-3 text-sm">
                <div className="flex justify-between gap-2"><span className="text-xs font-semibold text-slate-600">{a.author.displayName}</span><button type="button" className={btn} onClick={() => void del(open.id, a.id)}><Trash2 className="h-3.5 w-3.5 text-rose-600" /></button></div>
                <MathText text={a.body} className="mt-1" />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Paper import: admin uploads a PDF/image, Gemini splits it           */
/* ------------------------------------------------------------------ */
interface ImpItem { id: string; title: string; statement: string; answer?: string; solution?: string; numeric?: { value: number; tol: number } }
interface Imp { id: string; title: string; subject: string; examId?: string; createdAt: string; status: 'draft' | 'published'; items: ImpItem[] }

export const AdminPaperImports: React.FC<{ vi: boolean }> = ({ vi }) => {
  const req = useReq();
  const [list, setList] = useState<Imp[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [subject, setSubject] = useState('math');
  const [title, setTitle] = useState('');
  const [examId, setExamId] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const load = useCallback(async () => {
    try { const r = await req<{ imports: Imp[] }>('/api/exercise/imports'); setList(r.imports); } catch (e) { setMsg(errOf(e)); }
  }, [req]);
  useEffect(() => { void load(); }, [load]);

  const upload = async () => {
    if (!file || !title.trim()) { setMsg(vi ? 'Chọn file và nhập tên đề.' : 'Pick a file and a title.'); return; }
    if (file.size > 8 * 1024 * 1024) { setMsg(vi ? 'File tối đa 8 MB.' : 'Max 8 MB.'); return; }
    setBusy(true); setMsg(vi ? 'AI đang đọc đề, có thể mất 1–2 phút…' : 'AI is reading the paper…');
    try {
      const data = await new Promise<string>((res, rej) => {
        const fr = new FileReader(); fr.onerror = () => rej(fr.error);
        fr.onload = () => res(String(fr.result).split(',')[1] ?? ''); fr.readAsDataURL(file);
      });
      await req('/api/exercise/imports', { method: 'POST', body: JSON.stringify({ mimeType: file.type, data, subject, title, examId }) });
      setMsg(vi ? 'Đã tách xong, kiểm tra rồi bấm Đăng.' : 'Done. Review and publish.'); setFile(null); await load();
    } catch (e) { setMsg((vi ? 'Lỗi: ' : 'Error: ') + errOf(e)); }
    setBusy(false);
  };
  const edit = (id: string, idx: number, patch: Partial<ImpItem>) =>
    setList((l) => l.map((p) => p.id !== id ? p : { ...p, items: p.items.map((it, i) => i === idx ? { ...it, ...patch } : it) }));
  const save = async (p: Imp, publish: boolean) => {
    try { await req(`/api/exercise/imports/${p.id}`, { method: 'PUT', body: JSON.stringify({ title: p.title, items: p.items, publish }) }); await load(); setMsg(publish ? (vi ? 'Đã đăng đề.' : 'Published.') : (vi ? 'Đã lưu.' : 'Saved.')); }
    catch (e) { setMsg(errOf(e)); }
  };
  const del = async (p: Imp) => {
    if (!window.confirm(vi ? `Xoá đề "${p.title}"?` : `Delete "${p.title}"?`)) return;
    try { await req(`/api/exercise/imports/${p.id}`, { method: 'DELETE' }); await load(); } catch (e) { setMsg(errOf(e)); }
  };

  return (
    <div className="space-y-4">
      <div className={box}>
        <h3 className="mb-1 font-bold">{vi ? 'Tải đề PDF / ảnh lên' : 'Upload a paper'}</h3>
        <p className="mb-3 text-xs text-slate-500">{vi ? 'Gemini đọc file, tách từng câu kèm đáp án và lời giải. Bạn kiểm tra, sửa rồi bấm Đăng thì đề hiện trong tab "Đề thi thật".' : 'Gemini splits the paper into problems; review, then publish.'}</p>
        <div className="grid gap-2 sm:grid-cols-4">
          <select className={input} value={subject} onChange={(e) => setSubject(e.target.value)}>
            <option value="math">{vi ? 'Toán' : 'Math'}</option><option value="physics">{vi ? 'Vật lý' : 'Physics'}</option><option value="chemistry">{vi ? 'Hóa học' : 'Chemistry'}</option>
          </select>
          <input className={input} placeholder={vi ? 'Tên đề, vd: HSG QG 2024 Toán' : 'Title'} value={title} onChange={(e) => setTitle(e.target.value)} />
          <input className={input} placeholder={vi ? 'Mã kỳ thi (tuỳ chọn), vd: vmo' : 'Exam id (optional)'} value={examId} onChange={(e) => setExamId(e.target.value)} />
          <input type="file" accept="application/pdf,image/png,image/jpeg,image/webp" className="text-xs" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </div>
        <button className={`${btn} mt-3`} disabled={busy} onClick={() => void upload()}><Plus className="h-3.5 w-3.5" />{busy ? '…' : (vi ? 'Tách đề bằng AI' : 'Split with AI')}</button>
        {msg && <p className="mt-2 text-xs text-slate-600">{msg}</p>}
      </div>
      {list.map((p) => (
        <div key={p.id} className={box}>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <input className={`${input} max-w-sm font-semibold`} value={p.title} onChange={(e) => setList((l) => l.map((x) => x.id === p.id ? { ...x, title: e.target.value } : x))} />
            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${p.status === 'published' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{p.status === 'published' ? (vi ? 'Đã đăng' : 'Published') : (vi ? 'Nháp' : 'Draft')}</span>
            <span className="text-xs text-slate-500">{p.items.length} {vi ? 'bài' : 'items'}</span>
            <div className="ml-auto flex gap-2">
              <button className={btn} onClick={() => void save(p, false)}><Pencil className="h-3.5 w-3.5" />{vi ? 'Lưu' : 'Save'}</button>
              <button className={btn} onClick={() => void save(p, true)}>{vi ? 'Đăng' : 'Publish'}</button>
              <button className={btn} onClick={() => void del(p)}><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          </div>
          <div className="space-y-3">
            {p.items.map((it, i) => (
              <details key={it.id} className="rounded-xl border border-slate-100 p-3">
                <summary className="cursor-pointer text-sm font-semibold">{i + 1}. <MathText text={it.title} /></summary>
                <div className="mt-2 grid gap-2">
                  <input className={input} value={it.title} onChange={(e) => edit(p.id, i, { title: e.target.value })} />
                  <textarea className={input} rows={4} value={it.statement} onChange={(e) => edit(p.id, i, { statement: e.target.value })} />
                  <input className={input} placeholder={vi ? 'Đáp số' : 'Answer'} value={it.answer ?? ''} onChange={(e) => edit(p.id, i, { answer: e.target.value })} />
                  <textarea className={input} rows={3} placeholder={vi ? 'Lời giải' : 'Solution'} value={it.solution ?? ''} onChange={(e) => edit(p.id, i, { solution: e.target.value })} />
                  <div className="text-sm text-slate-700"><MathText text={it.statement} /></div>
                </div>
              </details>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};
