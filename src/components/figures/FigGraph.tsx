import React, { useMemo, useState } from 'react';
import { Btn, Note, Panel, Seg, StepperBar, TextInput, num, parseEdges, parseNums, str, useStepper, type FigProps } from './common';

/* ============================== layout ============================== */
type Pos = Record<number, [number, number]>;

function layout(nodes: number[], edges: Array<[number, number, number]>, W: number, H: number, seed: number): Pos {
  const n = nodes.length;
  const pos: Pos = {};
  nodes.forEach((v, i) => {
    const a = (2 * Math.PI * i) / Math.max(1, n) + seed;
    pos[v] = [W / 2 + Math.cos(a) * W * 0.35, H / 2 + Math.sin(a) * H * 0.35];
  });
  const k = Math.sqrt((W * H) / Math.max(1, n)) * 0.6;
  for (let it = 0; it < 300; it++) {
    const disp: Record<number, [number, number]> = {};
    for (const v of nodes) disp[v] = [0, 0];
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const a = nodes[i], b = nodes[j];
      let dx = pos[a][0] - pos[b][0], dy = pos[a][1] - pos[b][1];
      const d = Math.max(1, Math.hypot(dx, dy));
      const f = (k * k) / d;
      dx /= d; dy /= d;
      disp[a][0] += dx * f; disp[a][1] += dy * f; disp[b][0] -= dx * f; disp[b][1] -= dy * f;
    }
    for (const [u, v] of edges) {
      if (!pos[u] || !pos[v] || u === v) continue;
      let dx = pos[u][0] - pos[v][0], dy = pos[u][1] - pos[v][1];
      const d = Math.max(1, Math.hypot(dx, dy));
      const f = (d * d) / k;
      dx /= d; dy /= d;
      disp[u][0] -= dx * f; disp[u][1] -= dy * f; disp[v][0] += dx * f; disp[v][1] += dy * f;
    }
    const temp = 30 * (1 - it / 300) + 1;
    for (const v of nodes) {
      const [dx, dy] = disp[v];
      const d = Math.max(1, Math.hypot(dx, dy));
      pos[v][0] = Math.min(W - 24, Math.max(24, pos[v][0] + (dx / d) * Math.min(d, temp)));
      pos[v][1] = Math.min(H - 24, Math.max(24, pos[v][1] + (dy / d) * Math.min(d, temp)));
    }
  }
  return pos;
}

interface Frame { cur?: number; visited: number[]; frontier: number[]; used: string[]; dist?: Record<number, number | string>; color?: Record<number, number>; text: string }
const ek = (u: number, v: number, directed: boolean) => (directed || u < v ? `${u}-${v}` : `${v}-${u}`);

function adjacency(nodes: number[], edges: Array<[number, number, number]>, directed: boolean) {
  const g: Record<number, Array<[number, number]>> = {};
  for (const v of nodes) g[v] = [];
  for (const [u, v, w] of edges) { g[u].push([v, w]); if (!directed) g[v].push([u, w]); }
  for (const v of nodes) g[v].sort((a, b) => a[0] - b[0]);
  return g;
}

function traceFor(algo: string, nodes: number[], edges: Array<[number, number, number]>, directed: boolean, start: number, vi: boolean): Frame[] {
  const g = adjacency(nodes, edges, directed);
  const F: Frame[] = [];
  const T = (a: string, b: string) => (vi ? a : b);
  if (algo === 'bfs' || algo === 'dfs') {
    const seen = new Set<number>([start]);
    const dist: Record<number, number> = { [start]: 0 };
    const used: string[] = [];
    const order: number[] = [];
    const box = [start];
    F.push({ visited: [], frontier: [...box], used: [], dist: { ...dist }, text: T(`Bắt đầu từ ${start}. ${algo === 'bfs' ? 'Hàng đợi' : 'Ngăn xếp'}: [${box}]`, `Start at ${start}.`) });
    if (algo === 'bfs') {
      while (box.length) {
        const u = box.shift()!;
        order.push(u);
        const added: number[] = [];
        for (const [v] of g[u]) if (!seen.has(v)) { seen.add(v); dist[v] = dist[u] + 1; box.push(v); used.push(ek(u, v, directed)); added.push(v); }
        F.push({ cur: u, visited: [...order], frontier: [...box], used: [...used], dist: { ...dist }, text: T(`Lấy ${u} ra khỏi hàng đợi${added.length ? `, thêm ${added.join(', ')}` : ''}. Hàng đợi: [${box.join(', ')}]`, `Pop ${u}; queue [${box.join(', ')}]`) });
      }
    } else {
      const visit = (u: number) => {
        order.push(u);
        F.push({ cur: u, visited: [...order], frontier: [], used: [...used], dist: { ...dist }, text: T(`Vào đỉnh ${u} (thứ tự DFS: ${order.join(' → ')})`, `Enter ${u}`) });
        for (const [v] of g[u]) if (!seen.has(v)) { seen.add(v); dist[v] = dist[u] + 1; used.push(ek(u, v, directed)); visit(v); }
        F.push({ cur: u, visited: [...order], frontier: [], used: [...used], dist: { ...dist }, text: T(`Rời đỉnh ${u}, quay lui`, `Leave ${u}`) });
      };
      visit(start);
    }
    F.push({ visited: [...order], frontier: [], used: [...used], dist: { ...dist }, text: T(`Xong. ${algo === 'bfs' ? 'Số trên đỉnh là khoảng cách ngắn nhất (số cạnh) từ ' + start : 'Các cạnh cam tạo thành cây DFS'}.`, 'Done.') });
  } else if (algo === 'dijkstra') {
    const INF = Infinity;
    const d: Record<number, number> = {};
    for (const v of nodes) d[v] = INF;
    d[start] = 0;
    const done = new Set<number>();
    const parent: Record<number, number> = {};
    const show = () => Object.fromEntries(nodes.map((v) => [v, d[v] === INF ? '∞' : d[v]]));
    const usedOf = () => Object.entries(parent).map(([v, u]) => ek(u, Number(v), directed));
    F.push({ visited: [], frontier: [start], used: [], dist: show(), text: T(`d[${start}] = 0, các đỉnh khác ∞.`, 'Init.') });
    while (true) {
      let u = -1;
      for (const v of nodes) if (!done.has(v) && d[v] < INF && (u === -1 || d[v] < d[u])) u = v;
      if (u === -1) break;
      done.add(u);
      const relaxed: string[] = [];
      for (const [v, w] of g[u]) if (d[u] + w < d[v]) { d[v] = d[u] + w; parent[v] = u; relaxed.push(`${v} (${d[v]})`); }
      F.push({ cur: u, visited: [...done], frontier: nodes.filter((v) => !done.has(v) && d[v] < INF), used: usedOf(), dist: show(), text: T(`Chốt đỉnh ${u} (d = ${d[u]}).${relaxed.length ? ` Cập nhật: ${relaxed.join(', ')}` : ''}`, `Fix ${u}`) });
    }
    F.push({ visited: [...done], frontier: [], used: usedOf(), dist: show(), text: T('Xong. Cạnh cam là cây đường đi ngắn nhất.', 'Done.') });
  } else if (algo === 'topo') {
    const indeg: Record<number, number> = {};
    for (const v of nodes) indeg[v] = 0;
    for (const [, v] of edges) indeg[v]++;
    const q = nodes.filter((v) => indeg[v] === 0).sort((a, b) => a - b);
    const order: number[] = [];
    F.push({ visited: [], frontier: [...q], used: [], dist: { ...indeg }, text: T(`Số trên đỉnh là bậc vào. Các đỉnh bậc vào 0: [${q.join(', ')}]`, 'In-degrees.') });
    const used: string[] = [];
    while (q.length) {
      const u = q.shift()!;
      order.push(u);
      for (const [v] of g[u]) { indeg[v]--; used.push(ek(u, v, true)); if (indeg[v] === 0) q.push(v); }
      F.push({ cur: u, visited: [...order], frontier: [...q], used: [...used], dist: { ...indeg }, text: T(`Lấy ${u}. Thứ tự: ${order.join(' → ')}`, `Take ${u}`) });
    }
    F.push({ visited: order, frontier: [], used, dist: { ...indeg }, text: order.length < nodes.length ? T('Còn đỉnh chưa lấy được: đồ thị có chu trình!', 'Cycle!') : T(`Thứ tự tô-pô: ${order.join(' → ')}`, `Order: ${order.join(' → ')}`) });
  } else if (algo === 'mst') {
    const par: Record<number, number> = {};
    for (const v of nodes) par[v] = v;
    const find = (x: number): number => (par[x] === x ? x : (par[x] = find(par[x])));
    const sorted = [...edges].sort((a, b) => a[2] - b[2]);
    const used: string[] = [];
    let total = 0;
    F.push({ visited: [], frontier: [], used: [], text: T(`Sắp các cạnh theo trọng số: ${sorted.map((e) => `${e[0]}-${e[1]}(${e[2]})`).join(', ')}`, 'Sort edges.') });
    for (const [u, v, w] of sorted) {
      const a = find(u), b = find(v);
      if (a !== b) { par[a] = b; used.push(ek(u, v, false)); total += w; F.push({ cur: v, visited: [u, v], frontier: [], used: [...used], text: T(`Chọn cạnh ${u}-${v} (${w}). Tổng = ${total}`, `Take ${u}-${v}`) }); }
      else F.push({ visited: [u, v], frontier: [], used: [...used], text: T(`Bỏ cạnh ${u}-${v} (${w}) vì tạo chu trình.`, `Skip ${u}-${v}`) });
    }
    F.push({ visited: nodes, frontier: [], used, text: T(`Cây khung nhỏ nhất có tổng trọng số ${total}.`, `MST weight ${total}`) });
  } else if (algo === 'bipartite' || algo === 'components') {
    const color: Record<number, number> = {};
    const used: string[] = [];
    let comp = 0;
    let ok = true;
    for (const s of nodes) {
      if (color[s] !== undefined) continue;
      color[s] = algo === 'bipartite' ? 0 : comp;
      const q = [s];
      while (q.length) {
        const u = q.shift()!;
        for (const [v] of g[u]) {
          if (color[v] === undefined) { color[v] = algo === 'bipartite' ? 1 - color[u] : comp; used.push(ek(u, v, directed)); q.push(v); }
          else if (algo === 'bipartite' && color[v] === color[u]) ok = false;
        }
        F.push({ cur: u, visited: Object.keys(color).map(Number), frontier: [...q], used: [...used], color: { ...color }, text: algo === 'bipartite' ? T(`Tô màu từ ${u}: hàng xóm nhận màu ngược lại.`, `Color from ${u}`) : T(`Thành phần ${comp + 1}: thăm ${u}`, `Component ${comp + 1}`) });
      }
      comp++;
    }
    F.push({ visited: nodes, frontier: [], used, color, text: algo === 'bipartite' ? (ok ? T('Đồ thị hai phía: mọi cạnh nối hai màu khác nhau.', 'Bipartite.') : T('Có cạnh nối hai đỉnh cùng màu: KHÔNG hai phía (có chu trình lẻ).', 'Not bipartite.')) : T(`Có ${comp} thành phần liên thông.`, `${comp} components.`) });
  }
  if (!F.length) F.push({ visited: [], frontier: [], used: [], text: '' });
  return F;
}

const PALETTE = ['#f97316', '#3b82f6', '#10b981', '#a855f7', '#ef4444', '#eab308'];

export const GraphFig: React.FC<FigProps> = ({ vi, args }) => {
  const directed = !!args.directed;
  const weighted = !!args.weighted;
  const [text, setText] = useState(str(args.edges, '1 2, 1 3, 2 4, 3 4, 4 5, 5 6'));
  const [algo, setAlgo] = useState(str(args.algo, 'bfs'));
  const [seed, setSeed] = useState(0.3);
  const edges = useMemo(() => parseEdges(text).filter((e) => e[0] > 0 && e[1] > 0 && e[0] < 100 && e[1] < 100), [text]);
  const nodes = useMemo(() => [...new Set(edges.flatMap((e) => [e[0], e[1]]))].sort((a, b) => a - b), [edges]);
  const [start, setStart] = useState(num(args.start, 1));
  const W = 560, H = 300;
  const pos = useMemo(() => layout(nodes, edges, W, H, seed), [nodes, edges, seed]);
  const frames = useMemo(() => traceFor(algo, nodes, edges, directed || algo === 'topo', nodes.includes(start) ? start : nodes[0] ?? 1, vi), [algo, nodes, edges, directed, start, vi]);
  const s = useStepper(frames.length);
  const f = frames[Math.min(s.step, frames.length - 1)];
  const g = adjacency(nodes, edges, directed || algo === 'topo');
  const dir = directed || algo === 'topo';
  const algos: Array<[string, string]> = (Array.isArray(args.algos) ? (args.algos as string[]) : ['bfs', 'dfs', 'dijkstra', 'components']).map((a) => [a, ({ bfs: 'BFS', dfs: 'DFS', dijkstra: 'Dijkstra', topo: vi ? 'Tô-pô' : 'Topo', mst: 'Kruskal', bipartite: vi ? 'Hai phía' : 'Bipartite', components: vi ? 'Thành phần' : 'Components' } as Record<string, string>)[a] ?? a]);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <TextInput label={weighted || algo === 'dijkstra' || algo === 'mst' ? (vi ? 'Cạnh u v w' : 'Edges u v w') : vi ? 'Cạnh u v' : 'Edges u v'} value={text} onChange={(v) => { setText(v); s.setStep(0); }} />
        <Btn onClick={() => setSeed(seed + 1.7)}>{vi ? 'Xếp lại' : 'Re-layout'}</Btn>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Seg value={algo} options={algos} onChange={(v) => { setAlgo(v); s.setStep(0); }} />
        {algo !== 'mst' && algo !== 'topo' && algo !== 'components' && algo !== 'bipartite' && (
          <label className="text-xs text-slate-600">{vi ? 'Đỉnh xuất phát' : 'Start'} <select value={start} onChange={(e) => { setStart(Number(e.target.value)); s.setStep(0); }} className="rounded border border-slate-300 bg-white px-1 py-0.5">{nodes.map((v) => <option key={v}>{v}</option>)}</select></label>
        )}
      </div>
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_220px]">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-xl border border-slate-200 bg-white" role="img" aria-label={vi ? 'Hình vẽ đồ thị' : 'Graph drawing'}>
          <defs><marker id="arr" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" className="fill-slate-400" /></marker></defs>
          {edges.map(([u, v, w], i) => {
            const on = f.used.includes(ek(u, v, dir));
            const [x1, y1] = pos[u], [x2, y2] = pos[v];
            return (
              <g key={i}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={on ? 4 : 2} className={on ? 'stroke-orange-500' : 'stroke-slate-300'} markerEnd={dir ? 'url(#arr)' : undefined} />
                {(weighted || algo === 'dijkstra' || algo === 'mst') && <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 5} textAnchor="middle" className="fill-slate-600 text-[12px] font-semibold">{w}</text>}
              </g>
            );
          })}
          {nodes.map((v) => {
            const [x, y] = pos[v];
            const isCur = f.cur === v;
            const vis = f.visited.includes(v);
            const fr = f.frontier.includes(v);
            const col = f.color?.[v];
            return (
              <g key={v}>
                <circle cx={x} cy={y} r={18} strokeWidth={isCur ? 4 : 2} style={col !== undefined ? { fill: PALETTE[col % PALETTE.length], stroke: PALETTE[col % PALETTE.length] } : undefined}
                  className={col !== undefined ? '' : isCur ? 'fill-blue-600 stroke-blue-800' : vis ? 'fill-orange-100 stroke-orange-500' : fr ? 'fill-amber-50 stroke-amber-500' : 'fill-white stroke-slate-400'} />
                <text x={x} y={y + 4.5} textAnchor="middle" className={`text-[13px] font-semibold ${isCur || col !== undefined ? 'fill-white' : 'fill-slate-900'}`}>{v}</text>
                {f.dist && f.dist[v] !== undefined && <text x={x} y={y - 24} textAnchor="middle" className="fill-blue-700 text-[11px] font-bold">{String(f.dist[v])}</text>}
              </g>
            );
          })}
        </svg>
        <Panel className="max-h-[300px] overflow-auto">
          <p className="mb-1 text-xs font-semibold text-slate-700">{vi ? 'Danh sách kề' : 'Adjacency list'}</p>
          {nodes.map((v) => (
            <div key={v} className="mb-1 flex items-center gap-1 font-mono text-xs">
              <span className="w-9 shrink-0 text-slate-500">g[{v}]</span>
              {g[v].map(([to, w], i) => <span key={i} className={`rounded border px-1.5 py-0.5 ${f.cur === v ? 'border-orange-400 bg-orange-50' : 'border-slate-300 bg-white'}`}>{to}{weighted || algo === 'dijkstra' || algo === 'mst' ? `:${w}` : ''}</span>)}
            </div>
          ))}
        </Panel>
      </div>
      <StepperBar s={s} vi={vi} caption={f.text} />
    </div>
  );
};

/* ============================== tree ============================== */
function treeLayout(n: number, parent: number[], W: number) {
  const kids: number[][] = Array.from({ length: n + 1 }, () => []);
  for (let v = 2; v <= n; v++) if (parent[v] >= 1) kids[parent[v]].push(v);
  const depth: number[] = Array(n + 1).fill(0);
  const xs: number[] = Array(n + 1).fill(0);
  let leaf = 0;
  const dfs = (u: number) => {
    if (!kids[u].length) { xs[u] = leaf++; return; }
    for (const v of kids[u]) { depth[v] = depth[u] + 1; dfs(v); }
    xs[u] = (xs[kids[u][0]] + xs[kids[u][kids[u].length - 1]]) / 2;
  };
  dfs(1);
  const span = Math.max(1, leaf - 1);
  return { kids, depth, x: (v: number) => 30 + (xs[v] / span) * (W - 60), y: (v: number) => 30 + depth[v] * 62 };
}

export const TreeFig: React.FC<FigProps> = ({ vi, args }) => {
  const [text, setText] = useState(str(args.parents, '0 1 1 2 2 3 3 5 5'));
  const [mode, setMode] = useState(str(args.mode, 'euler'));
  const par = [0, ...parseNums(text)];
  const n = Math.min(31, par.length - 1);
  const parent = par.slice(0, n + 1).map((p, i) => (i <= 1 ? 0 : p >= 1 && p < i ? p : 1));
  const W = 560;
  const L = treeLayout(n, parent, W);
  const maxDepth = Math.max(0, ...L.depth.slice(1, n + 1));
  const H = 60 + maxDepth * 62;
  const [a, setA] = useState(Math.min(n, 8));
  const [b, setB] = useState(Math.min(n, 6));
  // Euler tour frames
  const frames = useMemo(() => {
    const fr: Array<{ cur: number; tin: Record<number, number>; tout: Record<number, number>; text: string }> = [];
    const tin: Record<number, number> = {}, tout: Record<number, number> = {};
    let timer = 0;
    const go = (u: number) => {
      tin[u] = ++timer;
      fr.push({ cur: u, tin: { ...tin }, tout: { ...tout }, text: vi ? `Vào ${u}: tin[${u}] = ${tin[u]}` : `Enter ${u}` });
      for (const v of L.kids[u]) go(v);
      tout[u] = timer;
      fr.push({ cur: u, tin: { ...tin }, tout: { ...tout }, text: vi ? `Rời ${u}: tout[${u}] = ${tout[u]}. Cây con của ${u} là đoạn [${tin[u]}, ${tout[u]}]` : `Leave ${u}` });
    };
    if (n >= 1) go(1);
    return fr;
  }, [n, text]); // eslint-disable-line react-hooks/exhaustive-deps
  const s = useStepper(frames.length, 600);
  const f = frames[Math.min(s.step, frames.length - 1)];
  // LCA path
  const anc = (v: number) => { const r: number[] = []; while (v >= 1) { r.push(v); v = parent[v]; } return r; };
  const pa = anc(a), pb = anc(b);
  const lca = pa.find((x) => pb.includes(x)) ?? 1;
  const path = new Set([...pa.slice(0, pa.indexOf(lca) + 1), ...pb.slice(0, pb.indexOf(lca) + 1)]);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <TextInput label={vi ? 'Cha p[1..n]' : 'Parents p[1..n]'} value={text} onChange={(v) => { setText(v); s.setStep(0); }} />
        <Seg value={mode} options={[['euler', vi ? 'Thứ tự DFS (tin/tout)' : 'Euler tour'], ['lca', 'LCA']]} onChange={setMode} />
      </div>
      {mode === 'lca' && (
        <div className="flex flex-wrap gap-3 text-xs text-slate-600">
          <label>u = <select value={a} onChange={(e) => setA(Number(e.target.value))} className="rounded border border-slate-300 bg-white px-1">{Array.from({ length: n }, (_, i) => <option key={i}>{i + 1}</option>)}</select></label>
          <label>v = <select value={b} onChange={(e) => setB(Number(e.target.value))} className="rounded border border-slate-300 bg-white px-1">{Array.from({ length: n }, (_, i) => <option key={i}>{i + 1}</option>)}</select></label>
          <span className="text-sm text-slate-900">LCA({a}, {b}) = <b>{lca}</b>. {vi ? 'Khoảng cách' : 'Distance'} = {L.depth[a] + L.depth[b] - 2 * L.depth[lca]}</span>
        </div>
      )}
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-xl border border-slate-200 bg-white" role="img" aria-label={vi ? 'Hình vẽ cây' : 'Tree'}>
        {Array.from({ length: n - 1 }, (_, i) => i + 2).map((v) => {
          const on = mode === 'lca' && path.has(v) && path.has(parent[v]);
          return <line key={v} x1={L.x(parent[v])} y1={L.y(parent[v])} x2={L.x(v)} y2={L.y(v)} strokeWidth={on ? 4 : 2} className={on ? 'stroke-orange-500' : 'stroke-slate-300'} />;
        })}
        {Array.from({ length: n }, (_, i) => i + 1).map((v) => {
          const hot = mode === 'euler' ? f?.cur === v : v === lca;
          const seen = mode === 'euler' ? f?.tin[v] !== undefined : path.has(v);
          return (
            <g key={v}>
              <circle cx={L.x(v)} cy={L.y(v)} r={16} strokeWidth={2} className={hot ? 'fill-blue-600 stroke-blue-800' : seen ? 'fill-orange-100 stroke-orange-500' : 'fill-white stroke-slate-400'} />
              <text x={L.x(v)} y={L.y(v) + 4.5} textAnchor="middle" className={`text-[12px] font-semibold ${hot ? 'fill-white' : 'fill-slate-900'}`}>{v}</text>
              {mode === 'euler' && f?.tin[v] !== undefined && <text x={L.x(v)} y={L.y(v) + 30} textAnchor="middle" className="fill-blue-700 font-mono text-[10px]">[{f.tin[v]},{f.tout[v] ?? '?'}]</text>}
            </g>
          );
        })}
      </svg>
      {mode === 'euler' ? <StepperBar s={s} vi={vi} caption={f?.text} /> : <Note>{vi ? 'Đường cam là đường đi u → LCA → v. Nhảy nhị phân đưa hai đỉnh về cùng độ sâu rồi nhảy cùng lúc các bước 2^k.' : 'The orange path goes u → LCA → v.'}</Note>}
    </div>
  );
};

/* ============================== DSU ============================== */
export const DsuFig: React.FC<FigProps> = ({ vi, args }) => {
  const n = Math.min(12, num(args.n, 8));
  const [text, setText] = useState(str(args.ops, '1 2, 3 4, 2 4, 5 6, 7 8, 6 8, 1 8'));
  const [compress, setCompress] = useState(true);
  const ops = parseEdges(text).filter((e) => e[0] >= 1 && e[0] <= n && e[1] >= 1 && e[1] <= n);
  const frames = useMemo(() => {
    const p = Array.from({ length: n + 1 }, (_, i) => i);
    const sz = Array(n + 1).fill(1);
    const find = (x: number): number => { if (p[x] === x) return x; const r = find(p[x]); if (compress) p[x] = r; return r; };
    const fr = [{ p: [...p], text: vi ? 'Ban đầu mỗi đỉnh là gốc của chính nó.' : 'Each node is its own root.' }];
    for (const [a, b] of ops) {
      let ra = find(a), rb = find(b);
      if (ra === rb) { fr.push({ p: [...p], text: vi ? `${a} và ${b} đã cùng tập (gốc ${ra}).` : `${a}, ${b} already joined.` }); continue; }
      if (sz[ra] < sz[rb]) [ra, rb] = [rb, ra];
      p[rb] = ra; sz[ra] += sz[rb];
      fr.push({ p: [...p], text: vi ? `union(${a}, ${b}): gắn gốc ${rb} vào gốc ${ra} (cây nhỏ vào cây lớn).` : `union(${a}, ${b})` });
    }
    return fr;
  }, [text, n, compress, vi]); // eslint-disable-line react-hooks/exhaustive-deps
  const s = useStepper(frames.length, 900);
  const f = frames[Math.min(s.step, frames.length - 1)];
  // Draw the forest by parent pointers.
  const kids: number[][] = Array.from({ length: n + 1 }, () => []);
  for (let v = 1; v <= n; v++) if (f.p[v] !== v) kids[f.p[v]].push(v);
  const roots = Array.from({ length: n }, (_, i) => i + 1).filter((v) => f.p[v] === v);
  const pos: Record<number, [number, number]> = {};
  let col = 0;
  const place = (u: number, d: number) => { if (!kids[u].length) { pos[u] = [col++, d]; return; } kids[u].forEach((v) => place(v, d + 1)); pos[u] = [(pos[kids[u][0]][0] + pos[kids[u][kids[u].length - 1]][0]) / 2, d]; };
  roots.forEach((r) => { place(r, 0); col += 0.6; });
  const W = 560, sx = (x: number) => 30 + (x / Math.max(1, col - 1)) * (W - 60);
  const H = 40 + Math.max(...Object.values(pos).map((q) => q[1])) * 60 + 30;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <TextInput label={vi ? 'Các phép union a b' : 'union a b'} value={text} onChange={(v) => { setText(v); s.setStep(0); }} />
        <Btn active={compress} onClick={() => setCompress(!compress)}>{vi ? 'Nén đường' : 'Path compression'}</Btn>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-xl border border-slate-200 bg-white">
        {Array.from({ length: n }, (_, i) => i + 1).filter((v) => f.p[v] !== v).map((v) => <line key={v} x1={sx(pos[v][0])} y1={30 + pos[v][1] * 60} x2={sx(pos[f.p[v]][0])} y2={30 + pos[f.p[v]][1] * 60} strokeWidth={2} className="stroke-slate-400" />)}
        {Array.from({ length: n }, (_, i) => i + 1).map((v) => (
          <g key={v}>
            <circle cx={sx(pos[v][0])} cy={30 + pos[v][1] * 60} r={15} strokeWidth={2} className={f.p[v] === v ? 'fill-emerald-100 stroke-emerald-600' : 'fill-white stroke-slate-400'} />
            <text x={sx(pos[v][0])} y={34 + pos[v][1] * 60} textAnchor="middle" className="fill-slate-900 text-[12px] font-semibold">{v}</text>
          </g>
        ))}
      </svg>
      <div className="flex flex-wrap gap-1 font-mono text-xs">{Array.from({ length: n }, (_, i) => i + 1).map((v) => <span key={v} className="rounded border border-slate-300 bg-white px-1.5 py-0.5">p[{v}]={f.p[v]}</span>)}</div>
      <StepperBar s={s} vi={vi} caption={f.text} />
    </div>
  );
};

/* ============================== segment tree / fenwick ============================== */
export const SegTreeFig: React.FC<FigProps> = ({ vi, args }) => {
  const [text, setText] = useState(str(args.array, '5 3 7 1 4 6 2 8'));
  const a = parseNums(text).slice(0, 16);
  const n = Math.max(1, a.length);
  const [l, setL] = useState(2);
  const [r, setR] = useState(Math.min(n, 6));
  const op = str(args.op, 'sum');
  const comb = (x: number, y: number) => (op === 'min' ? Math.min(x, y) : op === 'max' ? Math.max(x, y) : x + y);
  type Node = { lo: number; hi: number; val: number; depth: number; x: number };
  const nodes: Node[] = [];
  const build = (lo: number, hi: number, depth: number): number => {
    const idx = nodes.length;
    nodes.push({ lo, hi, val: 0, depth, x: (lo + hi) / 2 });
    if (lo === hi) { nodes[idx].val = a[lo - 1] ?? 0; return nodes[idx].val; }
    const m = (lo + hi) >> 1;
    nodes[idx].val = comb(build(lo, m, depth + 1), build(m + 1, hi, depth + 1));
    return nodes[idx].val;
  };
  build(1, n, 0);
  const L = Math.min(l, r), R = Math.max(l, r);
  const covering = nodes.filter((nd) => nd.lo >= L && nd.hi <= R && !nodes.some((p) => p !== nd && p.lo >= L && p.hi <= R && p.lo <= nd.lo && p.hi >= nd.hi && (p.hi - p.lo > nd.hi - nd.lo)));
  const partial = nodes.filter((nd) => !(nd.hi < L || nd.lo > R) && !(nd.lo >= L && nd.hi <= R));
  const ans = covering.reduce((acc, nd) => (acc === null ? nd.val : comb(acc, nd.val)), null as number | null);
  const W = 600, depthMax = Math.max(...nodes.map((x) => x.depth));
  const X = (x: number) => 20 + ((x - 1) / Math.max(1, n - 1)) * (W - 40);
  const H = 50 + depthMax * 56 + 30;
  return (
    <div className="space-y-3">
      <TextInput label={vi ? 'Mảng a' : 'Array a'} value={text} onChange={setText} />
      <div className="flex flex-wrap gap-3">
        <label className="text-xs text-slate-600">l = <input type="number" min={1} max={n} value={l} onChange={(e) => setL(Math.max(1, Math.min(n, Number(e.target.value))))} className="w-14 rounded border border-slate-300 bg-white px-1" /></label>
        <label className="text-xs text-slate-600">r = <input type="number" min={1} max={n} value={r} onChange={(e) => setR(Math.max(1, Math.min(n, Number(e.target.value))))} className="w-14 rounded border border-slate-300 bg-white px-1" /></label>
        <span className="text-sm text-slate-900">{op}(a[{L}..{R}]) = <b>{ans}</b> · {vi ? 'dùng' : 'uses'} {covering.length} {vi ? 'nút xanh' : 'green nodes'}, {vi ? 'đi qua' : 'visits'} {partial.length} {vi ? 'nút vàng' : 'yellow nodes'}</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-xl border border-slate-200 bg-white">
        {nodes.map((nd, i) => nodes.filter((c) => c.depth === nd.depth + 1 && c.lo >= nd.lo && c.hi <= nd.hi).map((c, j) => <line key={`${i}-${j}`} x1={X(nd.x)} y1={30 + nd.depth * 56} x2={X(c.x)} y2={30 + c.depth * 56} className="stroke-slate-300" strokeWidth={1.5} />))}
        {nodes.map((nd, i) => {
          const green = covering.includes(nd), yellow = partial.includes(nd);
          return (
            <g key={i}>
              <rect x={X(nd.x) - 22} y={16 + nd.depth * 56} width={44} height={28} rx={6} strokeWidth={2} className={green ? 'fill-emerald-100 stroke-emerald-600' : yellow ? 'fill-amber-50 stroke-amber-500' : 'fill-white stroke-slate-300'} />
              <text x={X(nd.x)} y={30 + nd.depth * 56} textAnchor="middle" className="fill-slate-900 text-[12px] font-bold">{nd.val}</text>
              <text x={X(nd.x)} y={41 + nd.depth * 56} textAnchor="middle" className="fill-slate-500 text-[8px]">[{nd.lo},{nd.hi}]</text>
            </g>
          );
        })}
      </svg>
      <Note>{vi ? `Mỗi nút lưu ${op} của một đoạn. Truy vấn [l, r] được ghép từ O(log n) nút xanh nằm trọn trong đoạn; nút vàng là nút đi qua nhưng phải xuống con.` : 'Each node stores a segment aggregate; a query combines O(log n) green nodes.'}</Note>
    </div>
  );
};

export const FenwickFig: React.FC<FigProps> = ({ vi }) => {
  const n = 16;
  const [i, setI] = useState(13);
  const lowbit = (x: number) => x & -x;
  const qpath: number[] = []; for (let x = i; x > 0; x -= lowbit(x)) qpath.push(x);
  const upath: number[] = []; for (let x = i; x <= n; x += lowbit(x)) upath.push(x);
  const W = 600, cw = (W - 40) / n;
  return (
    <div className="space-y-3">
      <label className="block max-w-md text-xs text-slate-600">i = <b className="font-mono">{i}</b> (= {i.toString(2).padStart(5, '0')}₂)
        <input type="range" min={1} max={n} value={i} onChange={(e) => setI(Number(e.target.value))} className="w-full accent-blue-600" />
      </label>
      <svg viewBox={`0 0 ${W} 250`} className="w-full rounded-xl border border-slate-200 bg-white">
        {Array.from({ length: n }, (_, k) => k + 1).map((x) => {
          const lb = lowbit(x), level = Math.log2(lb);
          const q = qpath.includes(x), u = upath.includes(x);
          return (
            <g key={x}>
              <rect x={20 + (x - lb) * cw + 2} y={200 - level * 40 - 26} width={lb * cw - 4} height={22} rx={5} strokeWidth={2} className={q ? 'fill-blue-100 stroke-blue-600' : u ? 'fill-orange-100 stroke-orange-500' : 'fill-slate-50 stroke-slate-300'} />
              <text x={20 + (x - 0.5) * cw} y={200 - level * 40 - 11} textAnchor="middle" className="fill-slate-700 text-[10px] font-semibold">T[{x}]</text>
              <text x={20 + (x - 0.5) * cw} y={232} textAnchor="middle" className="fill-slate-500 text-[10px]">{x}</text>
            </g>
          );
        })}
      </svg>
      <p className="text-sm text-slate-800"><span className="font-semibold text-blue-700">{vi ? 'Truy vấn tổng tiền tố' : 'Prefix query'}({i})</span> = {qpath.map((x) => `T[${x}]`).join(' + ')} <span className="text-slate-500">(i -= i & -i)</span></p>
      <p className="text-sm text-slate-800"><span className="font-semibold text-orange-600">{vi ? 'Cập nhật' : 'Update'}({i})</span> {vi ? 'sửa' : 'touches'} {upath.map((x) => `T[${x}]`).join(', ')} <span className="text-slate-500">(i += i & -i)</span></p>
      <Note>{vi ? 'T[x] quản lý đoạn (x − lowbit(x), x]. Cả truy vấn và cập nhật đi qua tối đa log₂ n ô.' : 'T[x] covers (x − lowbit(x), x].'}</Note>
    </div>
  );
};

/* ============================== trie ============================== */
export const TrieFig: React.FC<FigProps> = ({ vi, args }) => {
  const [text, setText] = useState(str(args.words, 'cat car cart dog do'));
  const [q, setQ] = useState('car');
  const words = text.split(/[\s,]+/).filter(Boolean).slice(0, 12).map((w) => w.toLowerCase().slice(0, 8));
  type T = { ch: string; kids: Map<string, number>; end: boolean; depth: number; x: number };
  const t: T[] = [{ ch: '', kids: new Map(), end: false, depth: 0, x: 0 }];
  for (const w of words) { let u = 0; for (const c of w) { if (!t[u].kids.has(c)) { t.push({ ch: c, kids: new Map(), end: false, depth: t[u].depth + 1, x: 0 }); t[u].kids.set(c, t.length - 1); } u = t[u].kids.get(c)!; } t[u].end = true; }
  let leaf = 0;
  const place = (u: number) => { const ks = [...t[u].kids.entries()].sort().map((e) => e[1]); if (!ks.length) { t[u].x = leaf++; return; } ks.forEach(place); t[u].x = (t[ks[0]].x + t[ks[ks.length - 1]].x) / 2; };
  place(0);
  const qpath = new Set<number>([0]);
  let u = 0, found = true;
  for (const c of q.toLowerCase()) { const v = t[u].kids.get(c); if (v === undefined) { found = false; break; } u = v; qpath.add(v); }
  const W = 560, dmax = Math.max(...t.map((x) => x.depth));
  const X = (x: number) => 25 + (x / Math.max(1, leaf - 1)) * (W - 50);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2"><TextInput label={vi ? 'Các từ' : 'Words'} value={text} onChange={setText} /><TextInput label={vi ? 'Tìm' : 'Find'} value={q} onChange={setQ} className="max-w-[200px]" /></div>
      <svg viewBox={`0 0 ${W} ${50 + dmax * 50}`} className="w-full rounded-xl border border-slate-200 bg-white">
        {t.map((nd, i) => [...nd.kids.values()].map((v) => <line key={`${i}-${v}`} x1={X(nd.x)} y1={22 + nd.depth * 50} x2={X(t[v].x)} y2={22 + t[v].depth * 50} strokeWidth={qpath.has(i) && qpath.has(v) ? 3.5 : 1.5} className={qpath.has(i) && qpath.has(v) ? 'stroke-orange-500' : 'stroke-slate-300'} />))}
        {t.map((nd, i) => (
          <g key={i}>
            <circle cx={X(nd.x)} cy={22 + nd.depth * 50} r={13} strokeWidth={nd.end ? 3 : 1.5} className={qpath.has(i) ? 'fill-orange-100 stroke-orange-500' : nd.end ? 'fill-emerald-50 stroke-emerald-600' : 'fill-white stroke-slate-400'} />
            <text x={X(nd.x)} y={26 + nd.depth * 50} textAnchor="middle" className="fill-slate-900 text-[12px] font-semibold">{i === 0 ? '•' : nd.ch}</text>
          </g>
        ))}
      </svg>
      <p className="text-sm text-slate-800">{found ? (t[u].end ? (vi ? `"${q}" có trong tập từ.` : 'Found.') : vi ? `"${q}" là tiền tố của một từ nhưng không phải từ hoàn chỉnh.` : 'Prefix only.') : vi ? `"${q}" không có.` : 'Not found.'} <span className="text-slate-500">{vi ? 'Nút viền xanh đậm đánh dấu kết thúc một từ.' : 'Thick green nodes end a word.'}</span></p>
    </div>
  );
};
