import React, { useRef, useState } from 'react';
import { Loader2, Play } from 'lucide-react';
import { runJavaScriptInSandbox } from '../utils/jsWorkerRunner';

/**
 * Lightweight code editor: a transparent textarea over a syntax-highlighted <pre>.
 * Supports Tab / Shift+Tab indent, auto-indent on Enter and closing brackets.
 */
const KW = new Set(('int long double float char bool void auto const static struct class return if else for while do break continue ' +
  'switch case default using namespace include define template typename public private new delete true false nullptr ' +
  'def import from as in not and or is None True False lambda pass elif try except finally with yield global class ' +
  'let var function const of typeof undefined null this vector string map set pair unsigned short sizeof').split(' '));

function esc(s: string) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

export function highlight(code: string, lang: string): string {
  const re = lang === 'python'
    ? /(#.*$)|("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)/gm
    : /(\/\/.*$|\/\*[\s\S]*?\*\/|^\s*#\s*\w+.*$)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|(\b\d+(?:\.\d+)?[uUlLfF]*\b)|([A-Za-z_]\w*)/gm;
  let out = ''; let last = 0;
  for (let m = re.exec(code); m; m = re.exec(code)) {
    out += esc(code.slice(last, m.index));
    const t = esc(m[0]);
    if (m[1]) out += `<span style="color:#6b7f99;font-style:italic">${t}</span>`;
    else if (m[2]) out += `<span style="color:#a5e075">${t}</span>`;
    else if (m[3]) out += `<span style="color:#f5a97f">${t}</span>`;
    else if (KW.has(m[0])) out += `<span style="color:#c792ea">${t}</span>`;
    else if (code[re.lastIndex] === '(') out += `<span style="color:#82aaff">${t}</span>`;
    else out += t;
    last = re.lastIndex;
  }
  return out + esc(code.slice(last)) + '\n';
}

const PAIRS: Record<string, string> = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'" };

export const CodeEditor: React.FC<{
  value: string; onChange: (v: string) => void; language: string;
  height?: number; placeholder?: string; ariaLabel?: string;
}> = ({ value, onChange, language, height = 380, placeholder, ariaLabel }) => {
  const pre = useRef<HTMLPreElement>(null);
  // Edit the DOM first so fast typing never works on a stale value, then tell React.
  const set = (el: HTMLTextAreaElement, next: string, caret: number, caretEnd = caret) => {
    el.value = next;
    el.setSelectionRange(caret, caretEnd);
    onChange(next);
  };
  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget; const s = el.selectionStart; const en = el.selectionEnd; const v = el.value;
    if (e.key === 'Tab') {
      e.preventDefault();
      const ls = v.lastIndexOf('\n', s - 1) + 1;
      if (e.shiftKey || s !== en) {
        const block = v.slice(ls, en);
        const lines = block.split('\n');
        const changed = lines.map((l) => e.shiftKey ? l.replace(/^ {1,4}/, '') : '    ' + l).join('\n');
        set(el, v.slice(0, ls) + changed + v.slice(en), ls, ls + changed.length);
      } else set(el, v.slice(0, s) + '    ' + v.slice(en), s + 4);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const ls = v.lastIndexOf('\n', s - 1) + 1;
      const indent = /^[ \t]*/.exec(v.slice(ls, s))![0];
      const prev = v.slice(0, s).trimEnd();
      const opens = /[{[(:]$/.test(prev);
      const inner = indent + (opens ? '    ' : '');
      if (opens && /^[}\])]/.test(v.slice(en))) {
        set(el, v.slice(0, s) + '\n' + inner + '\n' + indent + v.slice(en), s + 1 + inner.length);
      } else set(el, v.slice(0, s) + '\n' + inner + v.slice(en), s + 1 + inner.length);
    } else if (PAIRS[e.key] && s === en && !(e.key === "'" && language !== 'python' && /\w$/.test(v.slice(0, s)))) {
      if ((e.key === '"' || e.key === "'") && v[s] === e.key) { e.preventDefault(); set(el, v, s + 1); return; }
      e.preventDefault();
      set(el, v.slice(0, s) + e.key + PAIRS[e.key] + v.slice(en), s + 1);
    } else if ((e.key === ')' || e.key === ']' || e.key === '}') && v[s] === e.key && s === en) {
      e.preventDefault(); set(el, v, s + 1);
    } else if (e.key === 'Backspace' && s === en && s > 0 && PAIRS[v[s - 1]] === v[s]) {
      e.preventDefault(); set(el, v.slice(0, s - 1) + v.slice(s + 1), s - 1);
    }
  };
  const lines = value.split('\n').length;
  const cls = 'm-0 whitespace-pre p-4 pl-14 font-mono text-[13px] leading-6';
  return (
    <div className="keep-dark relative overflow-hidden bg-slate-950" style={{ height }}>
      <div aria-hidden="true" className="pointer-events-none absolute left-0 top-0 w-11 select-none overflow-hidden border-r border-slate-800 py-4 pr-2 text-right font-mono text-[12px] leading-6 text-slate-600"
        style={{ transform: `translateY(-${pre.current?.scrollTop ?? 0}px)` }} id="ce-gutter">
        {Array.from({ length: lines }, (_, i) => <div key={i}>{i + 1}</div>)}
      </div>
      <pre ref={pre} aria-hidden="true" className={`${cls} pointer-events-none absolute inset-0 overflow-hidden text-slate-100`}
        dangerouslySetInnerHTML={{ __html: highlight(value, language) }} />
      <textarea value={value} spellCheck={false} placeholder={placeholder} aria-label={ariaLabel}
        onChange={(e) => onChange(e.target.value)} onKeyDown={onKeyDown}
        onScroll={(e) => {
          const t = e.currentTarget; if (pre.current) { pre.current.scrollTop = t.scrollTop; pre.current.scrollLeft = t.scrollLeft; }
          const g = t.parentElement?.querySelector<HTMLDivElement>('#ce-gutter'); if (g) g.style.transform = `translateY(-${t.scrollTop}px)`;
        }}
        className={`${cls} absolute inset-0 h-full w-full resize-none overflow-auto bg-transparent text-transparent caret-white placeholder:text-slate-500 selection:bg-blue-500/40 focus:outline-none`} />
    </div>
  );
};

/** "Chạy thử" box: run the code against custom stdin without submitting. */
export const RunBox: React.FC<{ code: string; language: string; vi: boolean; defaultInput?: string; grader?: string }> = ({ code, language, vi, defaultInput = '', grader }) => {
  const [stdin, setStdin] = useState(defaultInput);
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState<{ text: string; err?: boolean; ms?: number } | null>(null);
  const run = async () => {
    setBusy(true); setOut(null);
    try {
      if (language === 'javascript') {
        const r = await runJavaScriptInSandbox({ code, stdin });
        setOut({ text: (r.stdout || '') + (r.stderr ? `\n${r.stderr}` : ''), err: !r.ok, ms: r.durationMs });
      } else {
        const res = await fetch('/api/compiler/run', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ language, code: grader ? `#include "${grader}"\n#line 1 "main.cpp"\n${code}` : code, stdin }) });
        const j = await res.json() as { data?: { ok: boolean; phase: string; stdout: string; stderr: string; compileOutput: string; timedOut: boolean; durationMs: number }; error?: string };
        if (!j.data) setOut({ text: j.error ?? 'error', err: true });
        else {
          const d = j.data;
          const text = d.phase === 'compile' && !d.ok ? (vi ? 'Lỗi biên dịch:\n' : 'Compile error:\n') + d.compileOutput
            : d.timedOut ? (vi ? 'Quá thời gian chạy.' : 'Time limit exceeded.') : d.stdout + (d.stderr ? `\n[stderr]\n${d.stderr}` : '');
          setOut({ text, err: !d.ok, ms: d.durationMs });
        }
      }
    } catch (e) { setOut({ text: String(e), err: true }); }
    setBusy(false);
  };
  return (
    <details className="border-t border-slate-200 px-4 py-3">
      <summary className="cursor-pointer text-sm font-semibold text-slate-700">▶ {vi ? 'Chạy thử với dữ liệu tự nhập' : 'Run with custom input'}</summary>
      <div className="mt-2 grid gap-2 md:grid-cols-2">
        <textarea value={stdin} onChange={(e) => setStdin(e.target.value)} rows={5} spellCheck={false} placeholder={vi ? 'Nhập dữ liệu vào (stdin)…' : 'stdin…'}
          className="w-full rounded-lg border border-slate-200 p-2 font-mono text-xs" />
        <pre className={`min-h-[7rem] overflow-auto whitespace-pre-wrap rounded-lg border p-2 font-mono text-xs ${out?.err ? 'border-red-200 bg-red-50 text-red-800' : 'border-slate-200 bg-slate-50 text-slate-800'}`}>
          {out ? out.text || (vi ? '(không có kết quả)' : '(no output)') : (vi ? 'Kết quả hiện ở đây' : 'Output appears here')}
        </pre>
      </div>
      <div className="mt-2 flex items-center gap-3">
        <button type="button" disabled={busy || !code.trim()} onClick={() => void run()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40">
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}{vi ? 'Chạy thử' : 'Run'}
        </button>
        {out?.ms != null && <span className="text-xs text-slate-500">{out.ms} ms · {vi ? 'không tính là nộp bài' : 'not a submission'}</span>}
      </div>
    </details>
  );
};
