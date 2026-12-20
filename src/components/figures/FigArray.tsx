import React, { useMemo, useState } from 'react';
import { Note, Seg, StepperBar, TextInput, num, parseNums, str, useStepper, type FigProps } from './common';

type Hi = Record<number, string>;
const CELL: Record<string, string> = {
  blue: 'border-blue-600 bg-blue-100 text-blue-900',
  orange: 'border-orange-500 bg-orange-100 text-orange-900',
  green: 'border-emerald-600 bg-emerald-100 text-emerald-900',
  gray: 'border-slate-200 bg-slate-100 text-slate-400',
  red: 'border-rose-500 bg-rose-100 text-rose-900',
};

const Row: React.FC<{ label: string; vals: Array<number | string>; hi?: Hi; marks?: Record<number, string>; start?: number }> = ({ label, vals, hi = {}, marks = {}, start = 1 }) => (
  <div className="flex items-end gap-1 overflow-x-auto pb-1">
    <span className="w-14 shrink-0 pb-2 text-right font-mono text-xs text-slate-500">{label}</span>
    {vals.map((v, i) => (
      <div key={i} className="flex flex-col items-center">
        <span className="h-4 font-mono text-[10px] font-bold text-blue-700">{marks[i] ?? ''}</span>
        <span className={`flex h-9 min-w-[38px] items-center justify-center rounded-md border-2 px-1 font-mono text-sm ${hi[i] ? CELL[hi[i]] : 'border-slate-300 bg-white text-slate-900'}`}>{v}</span>
        <span className="font-mono text-[10px] text-slate-400">{i + start}</span>
      </div>
    ))}
  </div>
);

/* ------------------------------ prefix / difference ------------------------------ */
export const PrefixFig: React.FC<FigProps> = ({ vi, args }) => {
  const [text, setText] = useState(str(args.array, '3 1 4 1 5 9 2 6'));
  const a = parseNums(text).slice(0, 14);
  const n = a.length;
  const [l, setL] = useState(3);
  const [r, setR] = useState(Math.min(n, 6));
  const mode = str(args.mode, 'prefix');
  const S = [0]; for (const x of a) S.push(S[S.length - 1] + x);
  const L = Math.max(1, Math.min(l, r, n)), R = Math.min(n, Math.max(l, r));
  const [add, setAdd] = useState(2);
  const hiA: Hi = {}; for (let i = L - 1; i < R; i++) hiA[i] = mode === 'diff' ? 'orange' : 'blue';
  const D = Array(n + 1).fill(0);
  if (mode === 'diff') { D[L - 1] += add; D[R] -= add; }
  const after = a.map((x, i) => x + D.slice(0, i + 1).reduce((s, y) => s + y, 0));
  return (
    <div className="space-y-3">
      <TextInput label={vi ? 'Mảng a' : 'Array a'} value={text} onChange={setText} />
      <div className="flex flex-wrap gap-4 text-xs text-slate-600">
        <label>l = <input type="number" min={1} max={n} value={l} onChange={(e) => setL(Number(e.target.value))} className="w-14 rounded border border-slate-300 bg-white px-1" /></label>
        <label>r = <input type="number" min={1} max={n} value={r} onChange={(e) => setR(Number(e.target.value))} className="w-14 rounded border border-slate-300 bg-white px-1" /></label>
        {mode === 'diff' && <label>{vi ? 'cộng thêm' : 'add'} x = <input type="number" value={add} onChange={(e) => setAdd(Number(e.target.value))} className="w-14 rounded border border-slate-300 bg-white px-1" /></label>}
      </div>
      <Row label="a" vals={a} hi={hiA} />
      {mode === 'prefix' ? (
        <>
          <Row label="S" vals={S} start={0} hi={{ [R]: 'green', [L - 1]: 'red' }} />
          <p className="text-sm text-slate-900">a[{L}] + … + a[{R}] = S[{R}] − S[{L - 1}] = {S[R]} − {S[L - 1]} = <b>{S[R] - S[L - 1]}</b></p>
          <Note>{vi ? 'S[i] = a[1] + … + a[i], S[0] = 0. Tính S một lần O(n), sau đó mỗi truy vấn tổng đoạn chỉ cần một phép trừ O(1).' : 'Build S once in O(n); each range sum is one subtraction.'}</Note>
        </>
      ) : (
        <>
          <Row label="D" vals={D} hi={{ [L - 1]: 'green', [R]: 'red' }} />
          <Row label={vi ? 'a mới' : 'new a'} vals={after} hi={hiA} />
          <Note>{vi ? `Cộng x vào cả đoạn [l, r] chỉ cần D[l] += x và D[r+1] -= x. Cộng dồn D rồi cộng vào a để được mảng mới. Nhiều cập nhật đoạn tốn O(1) mỗi cái.` : 'Range add = two point updates on the difference array.'}</Note>
        </>
      )}
    </div>
  );
};

/* ------------------------------ binary search ------------------------------ */
export const BinarySearchFig: React.FC<FigProps> = ({ vi, args }) => {
  const [text, setText] = useState(str(args.array, '2 5 8 12 16 23 38 56 72 91'));
  const a = parseNums(text).slice(0, 16).sort((x, y) => x - y);
  const [target, setTarget] = useState(num(args.target, 23));
  const frames = useMemo(() => {
    const fr: Array<{ lo: number; hi: number; mid: number; text: string }> = [];
    let lo = 0, hi = a.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const cmp = a[mid] === target ? 0 : a[mid] < target ? -1 : 1;
      fr.push({ lo, hi, mid, text: vi ? `lo=${lo + 1}, hi=${hi + 1}, mid=${mid + 1}: a[mid]=${a[mid]} ${cmp === 0 ? '= x. Tìm thấy!' : cmp < 0 ? `< ${target} → bỏ nửa trái` : `> ${target} → bỏ nửa phải`}` : `mid=${mid + 1}` });
      if (cmp === 0) return fr;
      if (cmp < 0) lo = mid + 1; else hi = mid - 1;
    }
    fr.push({ lo, hi, mid: -1, text: vi ? `Đoạn rỗng: không có ${target}. lower_bound trả về vị trí ${lo + 1}.` : 'Not found.' });
    return fr;
  }, [text, target, vi]); // eslint-disable-line react-hooks/exhaustive-deps
  const s = useStepper(frames.length, 900);
  const f = frames[Math.min(s.step, frames.length - 1)];
  const hi: Hi = {};
  a.forEach((_, i) => { if (i < f.lo || i > f.hi) hi[i] = 'gray'; });
  if (f.mid >= 0) hi[f.mid] = a[f.mid] === target ? 'green' : 'orange';
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2"><TextInput label={vi ? 'Mảng (tự sắp)' : 'Array (sorted)'} value={text} onChange={(v) => { setText(v); s.setStep(0); }} /><label className="text-xs text-slate-600">x = <input type="number" value={target} onChange={(e) => { setTarget(Number(e.target.value)); s.setStep(0); }} className="w-20 rounded border border-slate-300 bg-white px-1" /></label></div>
      <Row label="a" vals={a} hi={hi} marks={{ ...(f.lo < a.length ? { [f.lo]: 'lo' } : {}), ...(f.hi >= 0 ? { [f.hi]: 'hi' } : {}), ...(f.mid >= 0 ? { [f.mid]: 'mid' } : {}) }} />
      <StepperBar s={s} vi={vi} caption={f.text} />
      <Note>{vi ? `Mỗi bước loại một nửa mảng, nên chỉ cần tối đa ⌈log₂(${a.length}+1)⌉ = ${Math.ceil(Math.log2(a.length + 1))} bước.` : 'Each step halves the range.'}</Note>
    </div>
  );
};

/* ------------------------------ two pointers / sliding window ------------------------------ */
export const TwoPointersFig: React.FC<FigProps> = ({ vi, args }) => {
  const [text, setText] = useState(str(args.array, '2 1 3 2 4 1 1 2 5 1'));
  const [K, setK] = useState(num(args.k, 7));
  const a = parseNums(text).slice(0, 16).map((x) => Math.abs(x));
  const frames = useMemo(() => {
    const fr: Array<{ l: number; r: number; sum: number; best: [number, number]; text: string }> = [];
    let l = 0, sum = 0, best: [number, number] = [0, -1];
    for (let r = 0; r < a.length; r++) {
      sum += a[r];
      fr.push({ l, r, sum, best, text: vi ? `Mở rộng r → ${r + 1}, tổng = ${sum}` : `r → ${r + 1}` });
      while (sum > K) { sum -= a[l]; l++; fr.push({ l, r, sum, best, text: vi ? `Tổng > ${K}: dịch l → ${l + 1}, tổng = ${sum}` : `shrink` }); }
      if (r - l > best[1] - best[0]) { best = [l, r]; fr.push({ l, r, sum, best, text: vi ? `Đoạn [${l + 1}, ${r + 1}] dài ${r - l + 1} là dài nhất tới giờ.` : 'new best' }); }
    }
    return fr;
  }, [text, K, vi]); // eslint-disable-line react-hooks/exhaustive-deps
  const s = useStepper(frames.length, 650);
  const f = frames[Math.min(s.step, frames.length - 1)] ?? { l: 0, r: 0, sum: 0, best: [0, -1] as [number, number], text: '' };
  const hi: Hi = {}; for (let i = f.l; i <= f.r; i++) hi[i] = 'blue';
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2"><TextInput label={vi ? 'Mảng (số dương)' : 'Array'} value={text} onChange={(v) => { setText(v); s.setStep(0); }} /><label className="text-xs text-slate-600">{vi ? 'Tổng ≤' : 'Sum ≤'} <input type="number" value={K} onChange={(e) => { setK(Number(e.target.value)); s.setStep(0); }} className="w-16 rounded border border-slate-300 bg-white px-1" /></label></div>
      <Row label="a" vals={a} hi={hi} marks={{ [f.l]: 'l', [f.r]: f.l === f.r ? 'l=r' : 'r' }} />
      <p className="text-sm text-slate-900">{vi ? 'Đoạn dài nhất có tổng ≤' : 'Longest with sum ≤'} {K}: [{f.best[0] + 1}, {f.best[1] + 1}] ({vi ? 'độ dài' : 'length'} {f.best[1] - f.best[0] + 1})</p>
      <StepperBar s={s} vi={vi} caption={f.text} />
      <Note>{vi ? 'Cả l và r chỉ tiến về phía trước, mỗi con trỏ đi tối đa n bước, nên tổng O(n) thay vì O(n²).' : 'Both pointers only move forward: O(n).'}</Note>
    </div>
  );
};

/* ------------------------------ monotonic stack / deque ------------------------------ */
export const MonoStackFig: React.FC<FigProps> = ({ vi, args }) => {
  const [text, setText] = useState(str(args.array, '4 5 2 10 8 3 6 1 7'));
  const mode = str(args.mode, 'stack');
  const [k, setK] = useState(3);
  const a = parseNums(text).slice(0, 14);
  const frames = useMemo(() => {
    const fr: Array<{ i: number; st: number[]; ans: Array<number | string>; text: string }> = [];
    const ans: Array<number | string> = a.map(() => (mode === 'stack' ? -1 : ''));
    const st: number[] = [];
    for (let i = 0; i < a.length; i++) {
      if (mode === 'stack') {
        while (st.length && a[st[st.length - 1]] < a[i]) { const j = st.pop()!; ans[j] = a[i]; fr.push({ i, st: [...st], ans: [...ans], text: vi ? `a[${i + 1}]=${a[i]} > a[${j + 1}]=${a[j]}: lấy ${j + 1} ra, ans[${j + 1}] = ${a[i]}` : `pop ${j + 1}` }); }
        st.push(i);
        fr.push({ i, st: [...st], ans: [...ans], text: vi ? `Đẩy ${i + 1} vào ngăn xếp (giá trị giảm dần từ đáy lên).` : `push ${i + 1}` });
      } else {
        while (st.length && a[st[st.length - 1]] <= a[i]) st.pop();
        st.push(i);
        if (st[0] <= i - k) st.shift();
        if (i >= k - 1) ans[i] = a[st[0]];
        fr.push({ i, st: [...st], ans: [...ans], text: vi ? `Cửa sổ [${Math.max(1, i - k + 2)}, ${i + 1}]: deque giữ chỉ số có giá trị giảm dần, đầu deque là max = ${a[st[0]]}` : `window max ${a[st[0]]}` });
      }
    }
    return fr;
  }, [text, mode, k, vi]); // eslint-disable-line react-hooks/exhaustive-deps
  const s = useStepper(frames.length, 700);
  const f = frames[Math.min(s.step, frames.length - 1)] ?? { i: 0, st: [], ans: [], text: '' };
  const hi: Hi = {}; f.st.forEach((j) => { hi[j] = 'blue'; }); hi[f.i] = 'orange';
  if (mode !== 'stack') for (let j = Math.max(0, f.i - k + 1); j <= f.i; j++) if (!hi[j]) hi[j] = 'green';
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2"><TextInput label={vi ? 'Mảng a' : 'Array a'} value={text} onChange={(v) => { setText(v); s.setStep(0); }} />{mode !== 'stack' && <label className="text-xs text-slate-600">k = <input type="number" min={1} max={a.length} value={k} onChange={(e) => { setK(Math.max(1, Number(e.target.value))); s.setStep(0); }} className="w-14 rounded border border-slate-300 bg-white px-1" /></label>}</div>
      <Row label="a" vals={a} hi={hi} />
      <Row label={mode === 'stack' ? (vi ? 'lớn hơn' : 'next >') : 'max'} vals={f.ans} />
      <p className="font-mono text-xs text-slate-700">{mode === 'stack' ? 'stack' : 'deque'}: [{f.st.map((j) => `${j + 1}(${a[j]})`).join(', ')}]</p>
      <StepperBar s={s} vi={vi} caption={f.text} />
    </div>
  );
};

/* ------------------------------ LIS (patience) ------------------------------ */
export const LisFig: React.FC<FigProps> = ({ vi, args }) => {
  const [text, setText] = useState(str(args.array, '3 1 8 2 5 9 4 6 7'));
  const a = parseNums(text).slice(0, 14);
  const frames = useMemo(() => {
    const tail: number[] = [];
    const fr: Array<{ i: number; tail: number[]; pos: number; text: string }> = [];
    a.forEach((x, i) => {
      let lo = 0, hi = tail.length;
      while (lo < hi) { const m = (lo + hi) >> 1; if (tail[m] < x) lo = m + 1; else hi = m; }
      const app = lo === tail.length;
      tail[lo] = x;
      fr.push({ i, tail: [...tail], pos: lo, text: vi ? (app ? `${x} lớn hơn mọi phần tử cuối: nối dài, LIS = ${tail.length}` : `${x}: lower_bound ở vị trí ${lo + 1}, thay tail[${lo + 1}] để dãy tăng độ dài ${lo + 1} kết thúc nhỏ hơn`) : `x=${x}` });
    });
    return fr;
  }, [text, vi]); // eslint-disable-line react-hooks/exhaustive-deps
  const s = useStepper(frames.length, 900);
  const f = frames[Math.min(s.step, frames.length - 1)] ?? { i: 0, tail: [], pos: 0, text: '' };
  return (
    <div className="space-y-3">
      <TextInput label={vi ? 'Dãy a' : 'Array a'} value={text} onChange={(v) => { setText(v); s.setStep(0); }} />
      <Row label="a" vals={a} hi={{ [f.i]: 'orange' }} />
      <Row label="tail" vals={f.tail} hi={{ [f.pos]: 'green' }} />
      <StepperBar s={s} vi={vi} caption={f.text} />
      <Note>{vi ? 'tail[k] = phần tử cuối nhỏ nhất của một dãy con tăng độ dài k. Mảng tail luôn tăng nên chặt nhị phân được: O(n log n). Độ dài tail cuối cùng là độ dài LIS.' : 'tail stays sorted, so binary search works: O(n log n).'}</Note>
    </div>
  );
};

/* ------------------------------ strings: prefix function / Z ------------------------------ */
export const StringFig: React.FC<FigProps> = ({ vi, args }) => {
  const [s0, setS0] = useState(str(args.text, 'abacabab'));
  const mode = str(args.mode, 'kmp');
  const s = s0.slice(0, 18);
  const n = s.length;
  const frames = useMemo(() => {
    const fr: Array<{ i: number; arr: number[]; j: number; text: string }> = [];
    if (mode === 'kmp') {
      const pi = Array(n).fill(0);
      for (let i = 1; i < n; i++) {
        let j = pi[i - 1];
        while (j > 0 && s[i] !== s[j]) { fr.push({ i, arr: [...pi], j, text: vi ? `s[${i}]='${s[i]}' ≠ s[${j}]='${s[j]}': lùi j = π[${j - 1}] = ${pi[j - 1]}` : 'fallback' }); j = pi[j - 1]; }
        if (s[i] === s[j]) j++;
        pi[i] = j;
        fr.push({ i, arr: [...pi], j, text: vi ? `π[${i}] = ${j}: tiền tố dài ${j} trùng với hậu tố kết thúc tại ${i}${j ? ` ("${s.slice(0, j)}")` : ''}` : `pi=${j}` });
      }
    } else {
      const z = Array(n).fill(0);
      let l = 0, r = 0;
      for (let i = 1; i < n; i++) {
        if (i < r) z[i] = Math.min(r - i, z[i - l]);
        while (i + z[i] < n && s[z[i]] === s[i + z[i]]) z[i]++;
        if (i + z[i] > r) { l = i; r = i + z[i]; }
        fr.push({ i, arr: [...z], j: z[i], text: vi ? `z[${i}] = ${z[i]}: s bắt đầu từ ${i} trùng với tiền tố dài ${z[i]}. Hộp [l, r) = [${l}, ${r})` : `z=${z[i]}` });
      }
    }
    if (!fr.length) fr.push({ i: 0, arr: Array(n).fill(0), j: 0, text: '' });
    return fr;
  }, [s, mode, vi]); // eslint-disable-line react-hooks/exhaustive-deps
  const st = useStepper(frames.length, 800);
  const f = frames[Math.min(st.step, frames.length - 1)];
  const hi: Hi = {};
  if (mode === 'kmp') { for (let k = 0; k < f.j; k++) hi[k] = 'blue'; for (let k = f.i - f.j + 1; k <= f.i; k++) if (k >= 0) hi[k] = hi[k] ? 'green' : 'orange'; }
  else { for (let k = 0; k < f.j; k++) { hi[k] = 'blue'; hi[f.i + k] = hi[f.i + k] ? 'green' : 'orange'; } }
  return (
    <div className="space-y-3">
      <TextInput label={vi ? 'Xâu s' : 'String s'} value={s0} onChange={(v) => { setS0(v); st.setStep(0); }} />
      <Row label="s" vals={s.split('')} hi={hi} start={0} />
      <Row label={mode === 'kmp' ? 'π' : 'z'} vals={f.arr} hi={{ [f.i]: 'orange' }} start={0} />
      <StepperBar s={st} vi={vi} caption={f.text} />
      <Note>{mode === 'kmp' ? (vi ? 'Xanh: tiền tố. Cam: hậu tố trùng với nó. Để tìm mẫu p trong t, tính π của p + "#" + t: vị trí có π = |p| là một lần xuất hiện.' : 'Blue prefix equals orange suffix.') : vi ? 'Xanh: tiền tố. Cam: đoạn bắt đầu từ i trùng với tiền tố. Hộp [l, r) giúp tính mỗi z[i] khấu hao O(1).' : 'Blue prefix equals orange substring.'}</Note>
    </div>
  );
};

/* ------------------------------ bits ------------------------------ */
export const BitsFig: React.FC<FigProps> = ({ vi }) => {
  const [x, setX] = useState(44);
  const B = 8;
  const bits = Array.from({ length: B }, (_, i) => (x >> (B - 1 - i)) & 1);
  const low = x & -x;
  const subs: number[] = []; for (let s = x; s; s = (s - 1) & x) { subs.push(s); if (subs.length > 16) break; }
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-1">
        {bits.map((b, i) => (
          <button key={i} type="button" onClick={() => setX(x ^ (1 << (B - 1 - i)))} className={`flex h-12 w-11 flex-col items-center justify-center rounded-lg border-2 font-mono ${b ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 bg-white text-slate-700'}`}>
            <span className="text-lg font-bold">{b}</span><span className="text-[9px] opacity-70">2^{B - 1 - i}</span>
          </button>
        ))}
        <span className="ml-3 font-mono text-lg font-semibold text-slate-950">= {x}</span>
      </div>
      <div className="grid gap-1 font-mono text-xs text-slate-800 sm:grid-cols-2">
        <span>popcount(x) = {bits.reduce((s, b) => s + b, 0)}</span>
        <span>x &amp; -x ({vi ? 'bit thấp nhất' : 'lowest bit'}) = {low}</span>
        <span>x &amp; (x−1) = {x & (x - 1)}</span>
        <span>x &lt;&lt; 1 = {x << 1}, x &gt;&gt; 1 = {x >> 1}</span>
      </div>
      <p className="text-xs text-slate-700">{vi ? 'Các tập con khác rỗng của x' : 'Non-empty submasks'} (s = (s−1) &amp; x): <span className="font-mono">{subs.join(', ')}</span></p>
      <Note>{vi ? 'Bấm vào từng bit để bật/tắt. Mỗi số từ 0 đến 2ⁿ−1 biểu diễn một tập con của n phần tử.' : 'Click bits to toggle.'}</Note>
    </div>
  );
};

/* ------------------------------ DP tables ------------------------------ */
export const DpTableFig: React.FC<FigProps> = ({ vi, args }) => {
  const [kind, setKind] = useState(str(args.kind, 'lcs'));
  const [a, setA] = useState(str(args.a, 'ABCBDAB'));
  const [b, setB] = useState(str(args.b, 'BDCABA'));
  const [items, setItems] = useState(str(args.items, '2:3, 3:4, 4:5, 5:6'));
  const [W, setW] = useState(num(args.cap, 8));
  const table = useMemo(() => {
    if (kind === 'knapsack') {
      const it = items.split(',').map((p) => p.split(':').map(Number)).filter((p) => p.length === 2 && p.every(Number.isFinite)).slice(0, 8);
      const dp = Array.from({ length: it.length + 1 }, () => Array(W + 1).fill(0));
      for (let i = 1; i <= it.length; i++) for (let w = 0; w <= W; w++) { dp[i][w] = dp[i - 1][w]; if (w >= it[i - 1][0]) dp[i][w] = Math.max(dp[i][w], dp[i - 1][w - it[i - 1][0]] + it[i - 1][1]); }
      const path = new Set<string>(); let w = W;
      for (let i = it.length; i > 0; i--) { path.add(`${i},${w}`); if (dp[i][w] !== dp[i - 1][w]) w -= it[i - 1][0]; }
      return { dp, rows: ['∅', ...it.map((x) => `(${x[0]},${x[1]})`)], cols: Array.from({ length: W + 1 }, (_, i) => String(i)), path, ans: dp[it.length][W] };
    }
    const s = a.slice(0, 10), t = b.slice(0, 10);
    const dp = Array.from({ length: s.length + 1 }, (_, i) => Array.from({ length: t.length + 1 }, (_, j) => (kind === 'edit' ? (i === 0 ? j : j === 0 ? i : 0) : 0)));
    for (let i = 1; i <= s.length; i++) for (let j = 1; j <= t.length; j++) {
      dp[i][j] = kind === 'edit' ? Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (s[i - 1] === t[j - 1] ? 0 : 1)) : s[i - 1] === t[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
    const path = new Set<string>(); let i = s.length, j = t.length;
    while (i > 0 && j > 0) {
      path.add(`${i},${j}`);
      if (kind === 'lcs') { if (s[i - 1] === t[j - 1]) { i--; j--; } else if (dp[i - 1][j] >= dp[i][j - 1]) i--; else j--; }
      else { if (dp[i][j] === dp[i - 1][j - 1] + (s[i - 1] === t[j - 1] ? 0 : 1)) { i--; j--; } else if (dp[i][j] === dp[i - 1][j] + 1) i--; else j--; }
    }
    return { dp, rows: ['∅', ...s.split('')], cols: ['∅', ...t.split('')], path, ans: dp[s.length][t.length] };
  }, [kind, a, b, items, W]);
  return (
    <div className="space-y-3">
      <Seg value={kind} options={[['lcs', 'LCS'], ['edit', vi ? 'Sửa xâu' : 'Edit distance'], ['knapsack', vi ? 'Cái túi' : 'Knapsack']]} onChange={setKind} />
      {kind === 'knapsack' ? (
        <div className="flex flex-wrap gap-2"><TextInput label={vi ? 'Vật (khối lượng:giá trị)' : 'Items w:v'} value={items} onChange={setItems} /><label className="text-xs text-slate-600">W = <input type="number" min={1} max={15} value={W} onChange={(e) => setW(Math.max(1, Math.min(15, Number(e.target.value))))} className="w-14 rounded border border-slate-300 bg-white px-1" /></label></div>
      ) : (
        <div className="flex flex-wrap gap-2"><TextInput label="a" value={a} onChange={setA} /><TextInput label="b" value={b} onChange={setB} /></div>
      )}
      <div className="overflow-x-auto">
        <table className="border-collapse font-mono text-xs">
          <thead><tr><th />{table.cols.map((c, j) => <th key={j} className="px-2 py-1 text-slate-500">{c}</th>)}</tr></thead>
          <tbody>{table.dp.map((row, i) => (
            <tr key={i}><th className="px-2 text-slate-500">{table.rows[i]}</th>{row.map((v, j) => <td key={j} className={`h-7 w-8 border text-center ${table.path.has(`${i},${j}`) ? 'border-orange-400 bg-orange-100 font-bold text-orange-900' : 'border-slate-200 bg-white text-slate-800'}`}>{v}</td>)}</tr>
          ))}</tbody>
        </table>
      </div>
      <p className="text-sm text-slate-900">{kind === 'lcs' ? (vi ? 'Độ dài xâu con chung dài nhất' : 'LCS length') : kind === 'edit' ? (vi ? 'Khoảng cách sửa' : 'Edit distance') : vi ? 'Giá trị lớn nhất' : 'Best value'} = <b>{table.ans}</b></p>
      <Note>{vi ? 'Ô cam là đường truy vết từ ô đáp án về ô gốc. Mỗi ô chỉ phụ thuộc ô bên trên, bên trái hoặc chéo, nên điền theo hàng là đủ.' : 'Orange cells trace the answer back.'}</Note>
    </div>
  );
};

export const SortFig: React.FC<FigProps> = ({ vi }) => {
  const [text, setText] = useState('5 2 9 1 6 3 8 4 7');
  const [algo, setAlgo] = useState('insertion');
  const a0 = parseNums(text).slice(0, 14);
  const frames = useMemo(() => {
    const a = [...a0];
    const fr: Array<{ a: number[]; i: number; j: number; text: string }> = [{ a: [...a], i: -1, j: -1, text: vi ? 'Mảng ban đầu' : 'Start' }];
    if (algo === 'bubble') {
      for (let i = 0; i < a.length; i++) for (let j = 0; j + 1 < a.length - i; j++) { if (a[j] > a[j + 1]) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; fr.push({ a: [...a], i: j, j: j + 1, text: vi ? `Đổi chỗ ${a[j + 1]} và ${a[j]}` : 'swap' }); } }
    } else if (algo === 'insertion') {
      for (let i = 1; i < a.length; i++) { let j = i; while (j > 0 && a[j - 1] > a[j]) { [a[j - 1], a[j]] = [a[j], a[j - 1]]; j--; fr.push({ a: [...a], i: j, j: i, text: vi ? `Chèn ${a[j]} vào phần đã sắp [1..${i + 1}]` : 'insert' }); } }
    } else {
      const ms = (lo: number, hi: number) => {
        if (hi - lo < 1) return; const m = (lo + hi) >> 1; ms(lo, m); ms(m + 1, hi);
        const merged = [...a.slice(lo, m + 1), ...a.slice(m + 1, hi + 1)].sort((x, y) => x - y);
        for (let k = lo; k <= hi; k++) a[k] = merged[k - lo];
        fr.push({ a: [...a], i: lo, j: hi, text: vi ? `Trộn hai nửa đã sắp của đoạn [${lo + 1}, ${hi + 1}]` : 'merge' });
      };
      ms(0, a.length - 1);
    }
    fr.push({ a: [...a], i: -1, j: -1, text: vi ? 'Đã sắp xếp xong' : 'Sorted' });
    return fr;
  }, [text, algo, vi]); // eslint-disable-line react-hooks/exhaustive-deps
  const s = useStepper(frames.length, 450);
  const f = frames[Math.min(s.step, frames.length - 1)];
  const mx = Math.max(1, ...f.a);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2"><TextInput label={vi ? 'Mảng' : 'Array'} value={text} onChange={(v) => { setText(v); s.setStep(0); }} /><Seg value={algo} options={[['bubble', vi ? 'Nổi bọt' : 'Bubble'], ['insertion', vi ? 'Chèn' : 'Insertion'], ['merge', vi ? 'Trộn' : 'Merge']]} onChange={(v) => { setAlgo(v); s.setStep(0); }} /></div>
      <div className="flex h-40 items-end gap-1 rounded-xl border border-slate-200 bg-white p-2">
        {f.a.map((v, k) => {
          const on = algo === 'merge' ? k >= f.i && k <= f.j && f.i >= 0 : k === f.i || k === f.j;
          return <div key={k} className="flex flex-1 flex-col items-center justify-end"><span className="font-mono text-[10px] text-slate-600">{v}</span><div className={`w-full rounded-t ${on ? 'bg-orange-500' : 'bg-blue-500'}`} style={{ height: `${(v / mx) * 110}px` }} /></div>;
        })}
      </div>
      <StepperBar s={s} vi={vi} caption={f.text} />
      <Note>{vi ? 'Nổi bọt và chèn mất O(n²) phép so sánh; sắp xếp trộn chia đôi rồi trộn nên chỉ O(n log n).' : 'Bubble/insertion O(n²); merge sort O(n log n).'}</Note>
    </div>
  );
};

/* ------------------------------ grid BFS / DP paths ------------------------------ */
export const GridFig: React.FC<FigProps> = ({ vi, args }) => {
  const R = 8, C = 12;
  const mode = str(args.mode, 'bfs');
  const [walls, setWalls] = useState<Set<string>>(() => new Set(['1,3', '2,3', '3,3', '4,3', '5,6', '4,6', '3,6', '2,6', '6,9', '5,9', '4,9', '3,9', '1,9']));
  const toggle = (r: number, c: number) => { const k = `${r},${c}`; const nx = new Set(walls); if (nx.has(k)) nx.delete(k); else nx.add(k); setWalls(nx); };
  const res = useMemo(() => {
    const val: number[][] = Array.from({ length: R }, () => Array(C).fill(mode === 'bfs' ? -1 : 0));
    if (mode === 'bfs') {
      const q: Array<[number, number]> = [[0, 0]]; val[0][0] = 0;
      while (q.length) { const [r, c] = q.shift()!; for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nr = r + dr, nc = c + dc; if (nr >= 0 && nc >= 0 && nr < R && nc < C && val[nr][nc] === -1 && !walls.has(`${nr},${nc}`)) { val[nr][nc] = val[r][c] + 1; q.push([nr, nc]); } } }
    } else {
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { if (walls.has(`${r},${c}`)) { val[r][c] = 0; continue; } val[r][c] = r === 0 && c === 0 ? 1 : (r ? val[r - 1][c] : 0) + (c ? val[r][c - 1] : 0); }
    }
    return val;
  }, [walls, mode]);
  const maxV = Math.max(1, ...res.flat());
  return (
    <div className="space-y-2">
      <div className="grid gap-0.5" style={{ gridTemplateColumns: `repeat(${C}, minmax(0, 1fr))` }}>
        {res.map((row, r) => row.map((v, c) => {
          const wall = walls.has(`${r},${c}`);
          return (
            <button key={`${r}-${c}`} type="button" onClick={() => toggle(r, c)} className={`flex aspect-square items-center justify-center rounded text-[10px] font-mono ${wall ? 'bg-slate-700 text-slate-700' : v < 0 ? 'bg-slate-100 text-slate-400' : 'text-slate-900'}`}
              style={!wall && v >= 0 ? { background: `rgba(59,130,246,${0.12 + 0.6 * (mode === 'bfs' ? v / maxV : Math.log(1 + v) / Math.log(1 + maxV))})` } : undefined}>
              {wall ? '' : v < 0 ? '·' : v}
            </button>
          );
        }))}
      </div>
      <Note>{mode === 'bfs' ? (vi ? 'Bấm ô để đặt/bỏ tường. Số trong ô là khoảng cách BFS ngắn nhất từ góc trên trái. Ô "·" không tới được.' : 'Click to toggle walls. Numbers are BFS distances.') : vi ? 'Bấm ô để đặt/bỏ chướng ngại. Số trong ô là số đường đi (chỉ sang phải, xuống dưới): dp[i][j] = dp[i−1][j] + dp[i][j−1].' : 'Path counts: dp[i][j] = dp[i−1][j] + dp[i][j−1].'}</Note>
    </div>
  );
};
