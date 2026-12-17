/** Geometry construction model (points, lines, circles…) with dependent objects, GeoGebra-style. */

export type GeoObj =
  | { id: string; kind: 'point'; label: string; x: number; y: number }
  | { id: string; kind: 'midpoint'; label: string; a: string; b: string }
  | { id: string; kind: 'intersection'; label: string; o1: string; o2: string; which: 0 | 1 }
  | { id: string; kind: 'segment'; label: string; a: string; b: string }
  | { id: string; kind: 'line'; label: string; a: string; b: string }
  | { id: string; kind: 'ray'; label: string; a: string; b: string }
  | { id: string; kind: 'circle'; label: string; c: string; p: string }
  | { id: string; kind: 'polygon'; label: string; pts: string[] }
  | { id: string; kind: 'perp'; label: string; ref: string; p: string }
  | { id: string; kind: 'parallel'; label: string; ref: string; p: string }
  | { id: string; kind: 'bisector'; label: string; a: string; b: string }
  | { id: string; kind: 'angle'; label: string; a: string; b: string; c: string };

export type PointKind = 'point' | 'midpoint' | 'intersection';
export const POINT_KINDS: GeoObj['kind'][] = ['point', 'midpoint', 'intersection'];
export const LINEAR_KINDS: GeoObj['kind'][] = ['segment', 'line', 'ray', 'perp', 'parallel', 'bisector'];

export interface Vec {
  x: number;
  y: number;
}
/** A line-like object: point p, direction d, and the allowed parameter range for p + t·d. */
export interface Linear {
  p: Vec;
  d: Vec;
  tMin: number;
  tMax: number;
}
export interface Circle {
  c: Vec;
  r: number;
}

export type Shape = { type: 'point'; v: Vec } | { type: 'linear'; l: Linear } | { type: 'circle'; c: Circle } | { type: 'polygon'; pts: Vec[] } | { type: 'angle'; a: Vec; b: Vec; c: Vec; deg: number } | null;

const sub = (a: Vec, b: Vec): Vec => ({ x: a.x - b.x, y: a.y - b.y });
const add = (a: Vec, b: Vec): Vec => ({ x: a.x + b.x, y: a.y + b.y });
const mul = (a: Vec, k: number): Vec => ({ x: a.x * k, y: a.y * k });
const dot = (a: Vec, b: Vec) => a.x * b.x + a.y * b.y;
const cross = (a: Vec, b: Vec) => a.x * b.y - a.y * b.x;
export const dist = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);

export function resolveAll(objs: GeoObj[]): Map<string, Shape> {
  const byId = new Map(objs.map((o) => [o.id, o]));
  const memo = new Map<string, Shape>();
  const visiting = new Set<string>();

  const pointOf = (id: string): Vec | null => {
    const s = get(id);
    return s && s.type === 'point' ? s.v : null;
  };
  const linearOf = (id: string): Linear | null => {
    const s = get(id);
    return s && s.type === 'linear' ? s.l : null;
  };

  function get(id: string): Shape {
    if (memo.has(id)) return memo.get(id)!;
    const o = byId.get(id);
    if (!o || visiting.has(id)) return null;
    visiting.add(id);
    let res: Shape = null;
    switch (o.kind) {
      case 'point':
        res = { type: 'point', v: { x: o.x, y: o.y } };
        break;
      case 'midpoint': {
        const a = pointOf(o.a);
        const b = pointOf(o.b);
        if (a && b) res = { type: 'point', v: mul(add(a, b), 0.5) };
        break;
      }
      case 'segment':
      case 'line':
      case 'ray': {
        const a = pointOf(o.a);
        const b = pointOf(o.b);
        if (a && b && dist(a, b) > 1e-12) {
          res = {
            type: 'linear',
            l: { p: a, d: sub(b, a), tMin: o.kind === 'line' ? -Infinity : 0, tMax: o.kind === 'segment' ? 1 : Infinity },
          };
        }
        break;
      }
      case 'bisector': {
        const a = pointOf(o.a);
        const b = pointOf(o.b);
        if (a && b && dist(a, b) > 1e-12) {
          const d = sub(b, a);
          res = { type: 'linear', l: { p: mul(add(a, b), 0.5), d: { x: -d.y, y: d.x }, tMin: -Infinity, tMax: Infinity } };
        }
        break;
      }
      case 'perp':
      case 'parallel': {
        const ref = linearOf(o.ref);
        const p = pointOf(o.p);
        if (ref && p) {
          const d = o.kind === 'perp' ? { x: -ref.d.y, y: ref.d.x } : ref.d;
          res = { type: 'linear', l: { p, d, tMin: -Infinity, tMax: Infinity } };
        }
        break;
      }
      case 'circle': {
        const c = pointOf(o.c);
        const p = pointOf(o.p);
        if (c && p) res = { type: 'circle', c: { c, r: dist(c, p) } };
        break;
      }
      case 'polygon': {
        const pts = o.pts.map(pointOf);
        if (pts.every(Boolean)) res = { type: 'polygon', pts: pts as Vec[] };
        break;
      }
      case 'angle': {
        const a = pointOf(o.a);
        const b = pointOf(o.b);
        const c = pointOf(o.c);
        if (a && b && c) {
          const u = sub(a, b);
          const v = sub(c, b);
          let deg = (Math.atan2(cross(u, v), dot(u, v)) * 180) / Math.PI;
          if (deg < 0) deg += 360;
          res = { type: 'angle', a, b, c, deg };
        }
        break;
      }
      case 'intersection': {
        const pts = intersect(get(o.o1), get(o.o2));
        const v = pts[o.which];
        if (v) res = { type: 'point', v };
        break;
      }
    }
    visiting.delete(id);
    memo.set(id, res);
    return res;
  }

  for (const o of objs) get(o.id);
  return memo;
}

function inRange(l: Linear, t: number) {
  return t >= l.tMin - 1e-9 && t <= l.tMax + 1e-9;
}

function polygonEdges(pts: Vec[]): Linear[] {
  return pts.map((p, i) => ({ p, d: sub(pts[(i + 1) % pts.length], p), tMin: 0, tMax: 1 }));
}

export function intersect(s1: Shape, s2: Shape): Vec[] {
  if (!s1 || !s2) return [];
  if (s1.type === 'circle' && s2.type === 'linear') return intersect(s2, s1);
  if (s1.type === 'linear' && s2.type === 'linear') {
    const a = s1.l;
    const b = s2.l;
    const den = cross(a.d, b.d);
    if (Math.abs(den) < 1e-12) return [];
    const w = sub(b.p, a.p);
    const t = cross(w, b.d) / den;
    const u = cross(w, a.d) / den;
    if (!inRange(a, t) || !inRange(b, u)) return [];
    return [add(a.p, mul(a.d, t))];
  }
  if (s1.type === 'linear' && s2.type === 'circle') {
    const l = s1.l;
    const { c, r } = s2.c;
    const f = sub(l.p, c);
    const A = dot(l.d, l.d);
    const B = 2 * dot(f, l.d);
    const C = dot(f, f) - r * r;
    const disc = B * B - 4 * A * C;
    if (disc < -1e-12) return [];
    const sq = Math.sqrt(Math.max(0, disc));
    const ts = [(-B - sq) / (2 * A), (-B + sq) / (2 * A)];
    return ts.filter((t) => inRange(l, t)).map((t) => add(l.p, mul(l.d, t)));
  }
  if (s1.type === 'circle' && s2.type === 'circle') {
    const { c: c0, r: r0 } = s1.c;
    const { c: c1, r: r1 } = s2.c;
    const d = dist(c0, c1);
    if (d < 1e-12 || d > r0 + r1 + 1e-12 || d < Math.abs(r0 - r1) - 1e-12) return [];
    const a = (r0 * r0 - r1 * r1 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, r0 * r0 - a * a));
    const m = add(c0, mul(sub(c1, c0), a / d));
    const off = mul({ x: -(c1.y - c0.y), y: c1.x - c0.x }, h / d);
    return [add(m, off), sub(m, off)];
  }
  if (s1.type === 'polygon' || s2.type === 'polygon') {
    const poly = s1.type === 'polygon' ? s1 : (s2 as Extract<Shape, { type: 'polygon' }>);
    const other = s1.type === 'polygon' ? s2 : s1;
    const out: Vec[] = [];
    for (const e of polygonEdges(poly.pts)) out.push(...intersect({ type: 'linear', l: e }, other));
    return out.slice(0, 2);
  }
  return [];
}

/** Distance in world units from v to a shape (for hit testing). */
export function distanceToShape(s: Shape, v: Vec): number {
  if (!s) return Infinity;
  switch (s.type) {
    case 'point':
      return dist(s.v, v);
    case 'linear': {
      const { p, d, tMin, tMax } = s.l;
      let t = dot(sub(v, p), d) / dot(d, d);
      t = Math.max(tMin, Math.min(tMax, t));
      return dist(add(p, mul(d, t)), v);
    }
    case 'circle':
      return Math.abs(dist(s.c.c, v) - s.c.r);
    case 'polygon':
      return Math.min(...polygonEdges(s.pts).map((e) => distanceToShape({ type: 'linear', l: e }, v)));
    case 'angle':
      return dist(s.b, v);
  }
}

export function polygonArea(pts: Vec[]) {
  let a = 0;
  for (let i = 0; i < pts.length; i++) a += cross(pts[i], pts[(i + 1) % pts.length]);
  return Math.abs(a) / 2;
}

export function polygonPerimeter(pts: Vec[]) {
  return pts.reduce((s, p, i) => s + dist(p, pts[(i + 1) % pts.length]), 0);
}

/** Returns ids of all objects that depend (directly or not) on `id`, including itself. */
export function dependentsOf(objs: GeoObj[], id: string): Set<string> {
  const out = new Set([id]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const o of objs) {
      if (out.has(o.id)) continue;
      const refs = refsOf(o);
      if (refs.some((r) => out.has(r))) {
        out.add(o.id);
        changed = true;
      }
    }
  }
  return out;
}

export function refsOf(o: GeoObj): string[] {
  switch (o.kind) {
    case 'point':
      return [];
    case 'midpoint':
    case 'segment':
    case 'line':
    case 'ray':
    case 'bisector':
      return [o.a, o.b];
    case 'intersection':
      return [o.o1, o.o2];
    case 'circle':
      return [o.c, o.p];
    case 'polygon':
      return o.pts;
    case 'perp':
    case 'parallel':
      return [o.ref, o.p];
    case 'angle':
      return [o.a, o.b, o.c];
  }
}

const fmt = (n: number) => {
  const r = Math.round(n * 1000) / 1000;
  return Object.is(r, -0) ? '0' : String(r);
};
export const fmtNum = fmt;

/** Equation ax + by = c for a linear shape. */
export function lineEquation(l: Linear): string {
  const a = -l.d.y;
  const b = l.d.x;
  const c = a * l.p.x + b * l.p.y;
  const k = Math.hypot(a, b) || 1;
  // normalise so the first non-zero coefficient is positive and small numbers look nice
  let A = a / k;
  let B = b / k;
  let C = c / k;
  const lead = Math.abs(A) > 1e-9 ? A : B;
  if (lead < 0) {
    A = -A;
    B = -B;
    C = -C;
  }
  // scale so that the leading coefficient is 1 when possible
  const s = Math.abs(A) > 1e-9 ? A : B;
  A /= s;
  B /= s;
  C /= s;
  const parts: string[] = [];
  if (Math.abs(A) > 1e-9) parts.push(`${fmt(A) === '1' ? '' : fmt(A)}x`);
  if (Math.abs(B) > 1e-9) parts.push(`${parts.length ? (B < 0 ? ' − ' : ' + ') : B < 0 ? '−' : ''}${fmt(Math.abs(B)) === '1' ? '' : fmt(Math.abs(B))}y`);
  return `${parts.join('')} = ${fmt(C)}`;
}
