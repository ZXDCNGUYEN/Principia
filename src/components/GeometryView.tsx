import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Circle as CircleIcon,
  Crosshair,
  Download,
  Dot,
  Eraser,
  Grid3x3,
  Hexagon,
  Minus,
  Move,
  MoveRight,
  RotateCcw,
  Slash,
  Spline,
  SquareDashed,
  Trash2,
  TriangleRight,
  Undo2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  LINEAR_KINDS,
  POINT_KINDS,
  dependentsOf,
  distanceToShape,
  fmtNum,
  lineEquation,
  polygonArea,
  polygonPerimeter,
  resolveAll,
  dist,
  type GeoObj,
  type Linear,
  type Shape,
  type Vec,
} from '../geometry/model';
import { useI18n } from '../i18n/core';
import { findNiceGridStep } from '../utils/mathGraph';

type Tool =
  | 'move'
  | 'point'
  | 'segment'
  | 'line'
  | 'ray'
  | 'polygon'
  | 'circle'
  | 'midpoint'
  | 'bisector'
  | 'perp'
  | 'parallel'
  | 'intersect'
  | 'angle'
  | 'remove';

const TOOLS: Array<{ id: Tool; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'move', icon: Move },
  { id: 'point', icon: Dot },
  { id: 'segment', icon: Minus },
  { id: 'line', icon: Slash },
  { id: 'ray', icon: MoveRight },
  { id: 'polygon', icon: Hexagon },
  { id: 'circle', icon: CircleIcon },
  { id: 'midpoint', icon: Crosshair },
  { id: 'bisector', icon: SquareDashed },
  { id: 'perp', icon: TriangleRight },
  { id: 'parallel', icon: Spline },
  { id: 'intersect', icon: Crosshair },
  { id: 'angle', icon: TriangleRight },
  { id: 'remove', icon: Eraser },
];

const HINT: Record<Tool, string> = {
  move: 'hint_move',
  point: 'hint_point',
  segment: 'hint_two',
  line: 'hint_two',
  ray: 'hint_two',
  midpoint: 'hint_two',
  bisector: 'hint_two',
  polygon: 'hint_polygon',
  circle: 'hint_circle',
  perp: 'hint_ref',
  parallel: 'hint_ref',
  intersect: 'hint_intersect',
  angle: 'hint_angle',
  remove: 'hint_remove',
};

const HEIGHT = 560;
const HIT_PX = 9;
const GREEK = 'αβγδεζηθικλμνξοπρστυφχψω';

function nextLabel(objs: GeoObj[], kind: GeoObj['kind']): string {
  const used = new Set(objs.map((o) => o.label));
  let pool: string[];
  if (POINT_KINDS.includes(kind)) pool = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  else if (kind === 'circle') pool = 'cdkpqs'.split('');
  else if (kind === 'polygon') pool = ['P'];
  else if (kind === 'angle') pool = GREEK.split('');
  else pool = 'fghijlmnrtuvw'.split('');
  for (let round = 0; round < 50; round++) {
    for (const p of pool) {
      const l = kind === 'polygon' ? `${p}${round + 1}` : round === 0 ? p : `${p}${round}`;
      if (!used.has(l)) return l;
    }
  }
  return `o${objs.length}`;
}

let idCounter = 0;
const newId = () => `g${Date.now().toString(36)}${(idCounter++).toString(36)}`;

export const GeometryView: React.FC = () => {
  const { t } = useI18n();
  const g = (k: string) => t(`geometry.${k}` as Parameters<typeof t>[0]);
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [width, setWidth] = useState(900);
  const [objs, setObjs] = useState<GeoObj[]>([]);
  const [history, setHistory] = useState<GeoObj[][]>([]);
  const [tool, setTool] = useState<Tool>('point');
  const [pending, setPending] = useState<string[]>([]);
  const [view, setView] = useState({ scale: 50, ox: 450, oy: HEIGHT / 2 });
  const [showGrid, setShowGrid] = useState(true);
  const [showAxes, setShowAxes] = useState(true);
  const [snap, setSnap] = useState(true);
  const [hover, setHover] = useState<Vec | null>(null);
  const drag = useRef<{ mode: 'point' | 'pan'; id?: string; sx: number; sy: number; ox: number; oy: number; pushed: boolean } | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const w = Math.max(320, Math.floor(entry.contentRect.width));
      setWidth((prev) => {
        setView((v) => (prev === 900 && v.ox === 450 ? { ...v, ox: w / 2 } : v));
        return w;
      });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const shapes = useMemo(() => resolveAll(objs), [objs]);
  const toScreen = useCallback((v: Vec) => ({ x: view.ox + v.x * view.scale, y: view.oy - v.y * view.scale }), [view]);
  const toWorld = useCallback((sx: number, sy: number): Vec => ({ x: (sx - view.ox) / view.scale, y: (view.oy - sy) / view.scale }), [view]);

  const commit = (next: GeoObj[]) => {
    setHistory((h) => [...h.slice(-80), objs]);
    setObjs(next);
  };

  const eventPos = (e: React.PointerEvent | PointerEvent) => {
    const r = svgRef.current!.getBoundingClientRect();
    return { sx: e.clientX - r.left, sy: e.clientY - r.top };
  };

  const hit = (w: Vec, filter: (o: GeoObj) => boolean): GeoObj | null => {
    let best: GeoObj | null = null;
    let bestD = HIT_PX / view.scale;
    // points first
    const ordered = [...objs].sort((a, b) => Number(POINT_KINDS.includes(b.kind)) - Number(POINT_KINDS.includes(a.kind)));
    for (const o of ordered) {
      if (!filter(o)) continue;
      const d = distanceToShape(shapes.get(o.id) ?? null, w);
      const isPoint = POINT_KINDS.includes(o.kind);
      if (d < bestD || (isPoint && d < (HIT_PX * 1.2) / view.scale && (!best || !POINT_KINDS.includes(best.kind)))) {
        best = o;
        bestD = d;
      }
    }
    return best;
  };

  const snapWorld = (w: Vec): Vec => {
    if (!snap) return w;
    const step = findNiceGridStep(width / view.scale, 12) / 2;
    const sx = Math.round(w.x / step) * step;
    const sy = Math.round(w.y / step) * step;
    return Math.hypot((sx - w.x) * view.scale, (sy - w.y) * view.scale) < 10 ? { x: sx, y: sy } : w;
  };

  /** Returns an existing point under the cursor or creates a new free point. */
  const pickPoint = (w: Vec, working: GeoObj[]): { id: string; objs: GeoObj[] } => {
    const h = hit(w, (o) => POINT_KINDS.includes(o.kind));
    if (h) return { id: h.id, objs: working };
    const p = snapWorld(w);
    const o: GeoObj = { id: newId(), kind: 'point', label: nextLabel(working, 'point'), x: p.x, y: p.y };
    return { id: o.id, objs: [...working, o] };
  };

  const handleClick = (w: Vec) => {
    let working = objs;
    const needPoints = (n: number, make: (ids: string[], list: GeoObj[]) => GeoObj | GeoObj[]) => {
      const r = pickPoint(w, working);
      working = r.objs;
      const sel = [...pending, r.id];
      if (sel.length < n) {
        setPending(sel);
        if (working !== objs) commit(working);
        return;
      }
      if (new Set(sel).size < sel.length) {
        setPending([]);
        if (working !== objs) commit(working);
        return;
      }
      const made = make(sel, working);
      commit([...working, ...(Array.isArray(made) ? made : [made])]);
      setPending([]);
    };

    switch (tool) {
      case 'point': {
        const r = pickPoint(w, working);
        if (r.objs !== objs) commit(r.objs);
        return;
      }
      case 'segment':
      case 'line':
      case 'ray':
      case 'midpoint':
      case 'bisector':
      case 'circle':
        return needPoints(2, ([a, b], list) => {
          const kind = tool;
          const label = nextLabel(list, kind);
          if (kind === 'circle') return { id: newId(), kind, label, c: a, p: b };
          return { id: newId(), kind, label, a, b } as GeoObj;
        });
      case 'angle':
        return needPoints(3, ([a, b, c], list) => ({ id: newId(), kind: 'angle', label: nextLabel(list, 'angle'), a, b, c }));
      case 'polygon': {
        const r = pickPoint(w, working);
        working = r.objs;
        if (pending.length >= 3 && r.id === pending[0]) {
          commit([...working, { id: newId(), kind: 'polygon', label: nextLabel(working, 'polygon'), pts: pending }]);
          setPending([]);
          return;
        }
        if (!pending.includes(r.id)) setPending([...pending, r.id]);
        if (working !== objs) commit(working);
        return;
      }
      case 'perp':
      case 'parallel': {
        const hasRef = pending.find((id) => LINEAR_KINDS.includes(objs.find((o) => o.id === id)!.kind));
        const hasPoint = pending.find((id) => POINT_KINDS.includes(objs.find((o) => o.id === id)!.kind));
        if (!hasRef) {
          const l = hit(w, (o) => LINEAR_KINDS.includes(o.kind));
          if (l) {
            if (hasPoint) {
              commit([...objs, { id: newId(), kind: tool, label: nextLabel(objs, tool), ref: l.id, p: hasPoint }]);
              setPending([]);
            } else setPending([l.id]);
            return;
          }
          if (hasPoint) return;
          const r = pickPoint(w, working);
          if (r.objs !== objs) commit(r.objs);
          setPending([r.id]);
          return;
        }
        const r = pickPoint(w, working);
        working = r.objs;
        commit([...working, { id: newId(), kind: tool, label: nextLabel(working, tool), ref: hasRef, p: r.id }]);
        setPending([]);
        return;
      }
      case 'intersect': {
        const o = hit(w, (x) => !POINT_KINDS.includes(x.kind) && x.kind !== 'angle');
        if (!o) return;
        const sel = [...pending, o.id];
        if (sel.length < 2) return setPending(sel);
        setPending([]);
        if (sel[0] === sel[1]) return;
        const next = [...objs];
        for (const which of [0, 1] as const) {
          const cand: GeoObj = { id: newId(), kind: 'intersection', label: nextLabel(next, 'intersection'), o1: sel[0], o2: sel[1], which };
          const test = resolveAll([...next, cand]).get(cand.id);
          if (test && test.type === 'point') {
            // avoid duplicates of an existing point at the same place
            const dup = [...resolveAll(next).values()].some((s) => s && s.type === 'point' && dist(s.v, test.v) < 1e-9);
            if (!dup) next.push(cand);
          }
        }
        if (next.length !== objs.length) commit(next);
        return;
      }
      case 'remove': {
        const o = hit(w, () => true);
        if (!o) return;
        const gone = dependentsOf(objs, o.id);
        commit(objs.filter((x) => !gone.has(x.id)));
        return;
      }
      default:
        return;
    }
  };

  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    const { sx, sy } = eventPos(e);
    const w = toWorld(sx, sy);
    if (tool === 'move') {
      const h = hit(w, (o) => o.kind === 'point');
      (e.target as Element).setPointerCapture?.(e.pointerId);
      drag.current = h
        ? { mode: 'point', id: h.id, sx, sy, ox: 0, oy: 0, pushed: false }
        : { mode: 'pan', sx, sy, ox: view.ox, oy: view.oy, pushed: false };
      return;
    }
    handleClick(w);
  };

  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const { sx, sy } = eventPos(e);
    setHover(toWorld(sx, sy));
    const d = drag.current;
    if (!d) return;
    if (d.mode === 'pan') {
      setView((v) => ({ ...v, ox: d.ox + (sx - d.sx), oy: d.oy + (sy - d.sy) }));
      return;
    }
    const p = snapWorld(toWorld(sx, sy));
    if (!d.pushed) {
      setHistory((h) => [...h.slice(-80), objs]);
      d.pushed = true;
    }
    setObjs((list) => list.map((o) => (o.id === d.id && o.kind === 'point' ? { ...o, x: p.x, y: p.y } : o)));
  };

  const onPointerUp = () => {
    drag.current = null;
  };

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = svg.getBoundingClientRect();
      const sx = e.clientX - r.left;
      const sy = e.clientY - r.top;
      setView((v) => {
        const k = Math.exp(-e.deltaY * 0.0015);
        const scale = Math.min(2000, Math.max(4, v.scale * k));
        const f = scale / v.scale;
        return { scale, ox: sx - (sx - v.ox) * f, oy: sy - (sy - v.oy) * f };
      });
    };
    svg.addEventListener('wheel', onWheel, { passive: false });
    return () => svg.removeEventListener('wheel', onWheel);
  }, []);

  useEffect(() => setPending([]), [tool]);

  const zoom = (k: number) =>
    setView((v) => {
      const scale = Math.min(2000, Math.max(4, v.scale * k));
      const cx = width / 2;
      const cy = HEIGHT / 2;
      const f = scale / v.scale;
      return { scale, ox: cx - (cx - v.ox) * f, oy: cy - (cy - v.oy) * f };
    });

  const exportSvg = () => {
    const svg = svgRef.current;
    if (!svg) return;
    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    const cs = getComputedStyle(document.documentElement);
    let txt = new XMLSerializer().serializeToString(clone);
    txt = txt.replace(/var\((--color-[a-z0-9-]+)\)/g, (_m, name: string) => cs.getPropertyValue(name).trim() || '#000');
    const blob = new Blob([txt], { type: 'image/svg+xml' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'principia-geometry.svg';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  /* ------------------------------ rendering ------------------------------ */

  const step = findNiceGridStep(width / view.scale, 12);
  const wMin = toWorld(0, HEIGHT);
  const wMax = toWorld(width, 0);
  const gridLines: React.ReactNode[] = [];
  if (showGrid) {
    for (let x = Math.ceil(wMin.x / step) * step; x <= wMax.x; x += step) {
      const s = toScreen({ x, y: 0 }).x;
      gridLines.push(<line key={`gx${x}`} x1={s} x2={s} y1={0} y2={HEIGHT} style={{ stroke: 'var(--color-slate-200)' }} strokeWidth={1} />);
    }
    for (let y = Math.ceil(wMin.y / step) * step; y <= wMax.y; y += step) {
      const s = toScreen({ x: 0, y }).y;
      gridLines.push(<line key={`gy${y}`} y1={s} y2={s} x1={0} x2={width} style={{ stroke: 'var(--color-slate-200)' }} strokeWidth={1} />);
    }
  }
  const axisLabels: React.ReactNode[] = [];
  if (showAxes) {
    const o = toScreen({ x: 0, y: 0 });
    for (let x = Math.ceil(wMin.x / step) * step; x <= wMax.x; x += step) {
      if (Math.abs(x) < step / 2) continue;
      const s = toScreen({ x, y: 0 });
      axisLabels.push(
        <text key={`lx${x}`} x={s.x} y={Math.min(HEIGHT - 4, Math.max(12, o.y + 14))} textAnchor="middle" fontSize={10} style={{ fill: 'var(--color-slate-500)' }}>
          {fmtNum(x)}
        </text>
      );
    }
    for (let y = Math.ceil(wMin.y / step) * step; y <= wMax.y; y += step) {
      if (Math.abs(y) < step / 2) continue;
      const s = toScreen({ x: 0, y });
      axisLabels.push(
        <text key={`ly${y}`} x={Math.min(width - 4, Math.max(4, o.x - 5))} y={s.y + 3} textAnchor="end" fontSize={10} style={{ fill: 'var(--color-slate-500)' }}>
          {fmtNum(y)}
        </text>
      );
    }
  }

  const linearEnds = (l: Linear) => {
    const big = (Math.hypot(width, HEIGHT) / view.scale) * 2 + 1;
    const len = Math.hypot(l.d.x, l.d.y);
    const center = toWorld(width / 2, HEIGHT / 2);
    const tc = ((center.x - l.p.x) * l.d.x + (center.y - l.p.y) * l.d.y) / (len * len);
    const t0 = Math.max(l.tMin, tc - big / len);
    const t1 = Math.min(l.tMax, tc + big / len);
    return [toScreen({ x: l.p.x + l.d.x * t0, y: l.p.y + l.d.y * t0 }), toScreen({ x: l.p.x + l.d.x * t1, y: l.p.y + l.d.y * t1 })];
  };

  const isActive = (id: string) => pending.includes(id);
  const accent = 'var(--color-blue-600)';
  const ink = 'var(--color-slate-800)';

  const drawOrder: GeoObj['kind'][] = ['polygon', 'angle', 'circle', 'segment', 'line', 'ray', 'perp', 'parallel', 'bisector', 'point', 'midpoint', 'intersection'];
  const sorted = [...objs].sort((a, b) => drawOrder.indexOf(a.kind) - drawOrder.indexOf(b.kind));

  const renderObj = (o: GeoObj) => {
    const s = shapes.get(o.id);
    if (!s) return null;
    const active = isActive(o.id);
    const strokeW = active ? 3.5 : 2;
    switch (s.type) {
      case 'polygon': {
        const pts = s.pts.map(toScreen);
        return (
          <polygon key={o.id} points={pts.map((p) => `${p.x},${p.y}`).join(' ')} style={{ fill: 'var(--color-blue-500)', stroke: accent }} fillOpacity={0.12} strokeWidth={strokeW} />
        );
      }
      case 'circle': {
        const c = toScreen(s.c.c);
        return <circle key={o.id} cx={c.x} cy={c.y} r={s.c.r * view.scale} fill="none" style={{ stroke: 'var(--color-emerald-600)' }} strokeWidth={strokeW} />;
      }
      case 'linear': {
        const [a, b] = linearEnds(s.l);
        const dashed = o.kind === 'perp' || o.kind === 'parallel' || o.kind === 'bisector';
        return (
          <line key={o.id} x1={a.x} y1={a.y} x2={b.x} y2={b.y} style={{ stroke: o.kind === 'segment' ? ink : 'var(--color-violet-600)' }} strokeWidth={strokeW} strokeDasharray={dashed ? '6 5' : undefined} />
        );
      }
      case 'angle': {
        const b = toScreen(s.b);
        const r = 26;
        const a1 = Math.atan2(-(s.a.y - s.b.y), s.a.x - s.b.x);
        const a2 = a1 - (s.deg * Math.PI) / 180;
        const p1 = { x: b.x + r * Math.cos(a1), y: b.y + r * Math.sin(a1) };
        const p2 = { x: b.x + r * Math.cos(a2), y: b.y + r * Math.sin(a2) };
        const mid = a1 - (s.deg * Math.PI) / 360;
        const large = s.deg > 180 ? 1 : 0;
        return (
          <g key={o.id}>
            <path d={`M ${b.x} ${b.y} L ${p1.x} ${p1.y} A ${r} ${r} 0 ${large} 0 ${p2.x} ${p2.y} Z`} style={{ fill: 'var(--color-amber-400)', stroke: 'var(--color-amber-600)' }} fillOpacity={0.3} strokeWidth={1.5} />
            <text x={b.x + (r + 16) * Math.cos(mid)} y={b.y + (r + 16) * Math.sin(mid) + 4} textAnchor="middle" fontSize={12} fontWeight={600} style={{ fill: 'var(--color-amber-700)' }}>
              {fmtNum(s.deg)}°
            </text>
          </g>
        );
      }
      case 'point': {
        const p = toScreen(s.v);
        const free = o.kind === 'point';
        return (
          <g key={o.id}>
            <circle cx={p.x} cy={p.y} r={active ? 7 : 5} style={{ fill: free ? accent : 'var(--color-slate-700)', stroke: 'var(--color-white)' }} strokeWidth={2} />
            <text x={p.x + 8} y={p.y - 8} fontSize={13} fontWeight={600} style={{ fill: ink }}>
              {o.label}
            </text>
          </g>
        );
      }
    }
  };

  const describe = (o: GeoObj): string => {
    const s = shapes.get(o.id);
    const lbl = (id: string) => objs.find((x) => x.id === id)?.label ?? '?';
    if (!s) return g('undefined');
    switch (s.type) {
      case 'point':
        return `(${fmtNum(s.v.x)}, ${fmtNum(s.v.y)})${o.kind === 'point' ? '' : ''}`;
      case 'linear':
        if (o.kind === 'segment') return `${lbl(o.a)}${lbl(o.b)} · ${g('length')} ${fmtNum(Math.hypot(s.l.d.x, s.l.d.y))}`;
        return lineEquation(s.l);
      case 'circle': {
        const c = s.c.c;
        const sign = (n: number) => (n < 0 ? `+ ${fmtNum(-n)}` : `− ${fmtNum(n)}`);
        return `(x ${sign(c.x)})² + (y ${sign(c.y)})² = ${fmtNum(s.c.r * s.c.r)}`;
      }
      case 'polygon':
        return `${g('area')} ${fmtNum(polygonArea(s.pts))} · ${g('perimeter')} ${fmtNum(polygonPerimeter(s.pts))}`;
      case 'angle':
        return `∠${o.kind === 'angle' ? `${lbl(o.a)}${lbl(o.b)}${lbl(o.c)}` : ''} = ${fmtNum(s.deg)}°`;
    }
  };

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6">
      <div className="mb-5">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-950">{g('title')}</h1>
        <p className="mt-1 text-sm text-slate-600">{g('subtitle')}</p>
      </div>

      <div className="mb-3 flex flex-wrap gap-1.5" role="toolbar" aria-label={g('title')}>
        {TOOLS.map(({ id, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTool(id)}
            aria-pressed={tool === id}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
              tool === id ? 'border-blue-400 bg-blue-50 text-blue-900' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {g(id === 'remove' ? 'remove' : id)}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-2 text-xs">
            <span className="text-slate-600">{g(HINT[tool])}</span>
            <span className="font-mono text-slate-400">{hover ? `x = ${fmtNum(hover.x)}, y = ${fmtNum(hover.y)}` : ''}</span>
          </div>
          <div ref={wrapRef} className="relative">
            <svg
              ref={svgRef}
              width={width}
              height={HEIGHT}
              className={`block touch-none select-none ${tool === 'move' ? 'cursor-grab' : 'cursor-crosshair'}`}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerLeave={() => setHover(null)}
            >
              <rect x={0} y={0} width={width} height={HEIGHT} style={{ fill: 'var(--color-white)' }} />
              {gridLines}
              {showAxes && (
                <g style={{ stroke: 'var(--color-slate-500)' }} strokeWidth={1.3}>
                  <line x1={0} x2={width} y1={toScreen({ x: 0, y: 0 }).y} y2={toScreen({ x: 0, y: 0 }).y} />
                  <line y1={0} y2={HEIGHT} x1={toScreen({ x: 0, y: 0 }).x} x2={toScreen({ x: 0, y: 0 }).x} />
                </g>
              )}
              {axisLabels}
              {sorted.map(renderObj)}
            </svg>
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 px-4 py-2.5">
            <button type="button" disabled={!history.length} onClick={() => { setObjs(history[history.length - 1]); setHistory((h) => h.slice(0, -1)); setPending([]); }} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40">
              <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
              {g('undo')}
            </button>
            <button type="button" disabled={!objs.length} onClick={() => { commit([]); setPending([]); }} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40">
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              {g('clear')}
            </button>
            <span className="mx-1 h-5 w-px bg-slate-200" aria-hidden="true" />
            {[
              { on: showGrid, set: setShowGrid, label: g('grid'), icon: Grid3x3 },
              { on: showAxes, set: setShowAxes, label: g('axes'), icon: Crosshair },
              { on: snap, set: setSnap, label: g('snap'), icon: Dot },
            ].map((b) => (
              <button key={b.label} type="button" aria-pressed={b.on} onClick={() => b.set(!b.on)} className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold ${b.on ? 'border-blue-300 bg-blue-50 text-blue-900' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                <b.icon className="h-3.5 w-3.5" aria-hidden="true" />
                {b.label}
              </button>
            ))}
            <span className="ml-auto" />
            <button type="button" onClick={() => zoom(1.25)} aria-label={g('zoomIn')} className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"><ZoomIn className="h-4 w-4" /></button>
            <button type="button" onClick={() => zoom(0.8)} aria-label={g('zoomOut')} className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"><ZoomOut className="h-4 w-4" /></button>
            <button type="button" onClick={() => setView({ scale: 50, ox: width / 2, oy: HEIGHT / 2 })} aria-label={g('resetView')} className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"><RotateCcw className="h-4 w-4" /></button>
            <button type="button" onClick={exportSvg} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              {g('exportSvg')}
            </button>
          </div>
        </div>

        <aside className="rounded-2xl border border-slate-200 bg-white">
          <h2 className="border-b border-slate-200 px-4 py-3 text-sm font-semibold text-slate-950">{g('algebra')}</h2>
          {objs.length === 0 ? (
            <p className="px-4 py-6 text-sm text-slate-500">{g('empty')}</p>
          ) : (
            <ul className="max-h-[560px] divide-y divide-slate-100 overflow-auto">
              {objs.map((o) => (
                <li key={o.id} className={`group flex items-start gap-2 px-4 py-2.5 ${isActive(o.id) ? 'bg-blue-50' : ''}`}>
                  <span className="mt-0.5 min-w-[26px] font-mono text-sm font-semibold text-slate-950">{o.label}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[11px] uppercase tracking-wide text-slate-400">{o.kind === 'point' ? g('free') : g(o.kind === 'intersection' ? 'intersect' : o.kind)}</span>
                    <span className="block break-words font-mono text-xs text-slate-700">{describe(o)}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => { const gone = dependentsOf(objs, o.id); commit(objs.filter((x) => !gone.has(x.id))); }}
                    aria-label={`${g('remove')} ${o.label}`}
                    className="rounded p-1 text-slate-300 opacity-0 hover:text-red-600 group-hover:opacity-100 focus:opacity-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
};
