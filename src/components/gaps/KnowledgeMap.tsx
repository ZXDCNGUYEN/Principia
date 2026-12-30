import React, { useMemo } from 'react';
import { ancestors, SKILLS, STRANDS, type Strand } from '../../data/skillGraph';
import type { SkillStatus } from '../../utils/gapEngine';
import { STATUS } from './shared';

const W = 128, H = 46, GAP_X = 20, GAP_Y = 10, TOP = 30;
const ORDER = Object.keys(STRANDS) as Strand[];
const GRADES = [...new Set(SKILLS.map((s) => s.grade))].sort((a, b) => a - b);
const COLUMNS = GRADES.map((g) => SKILLS.filter((s) => s.grade === g).sort((a, b) => ORDER.indexOf(a.strand) - ORDER.indexOf(b.strand)));
const POS = new Map(COLUMNS.flatMap((col, x) => col.map((s, y) => [s.id, { x: 10 + x * (W + GAP_X), y: TOP + y * (H + GAP_Y), col: x }] as const)));
const WIDTH = GRADES.length * (W + GAP_X) - GAP_X + 20;
const HEIGHT = TOP + Math.max(...COLUMNS.map((c) => c.length)) * (H + GAP_Y);
const EDGES = SKILLS.flatMap((s) => s.needs.map((n) => [n, s.id] as const));

/** Skills by grade, with a line from each skill to the ones built on it. Picking a skill lights up everything it rests on. */
export const KnowledgeMap: React.FC<{ status: Record<string, SkillStatus>; picked: string | null; onPick: (id: string) => void; vi: boolean }> = ({ status, picked, onPick, vi }) => {
  const lit = useMemo(() => new Set(picked ? [picked, ...ancestors(picked)] : []), [picked]);
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-slate-50" tabIndex={0} role="group" aria-label={vi ? 'Bản đồ kiến thức Toán' : 'Maths knowledge map'}>
      <div className="relative" style={{ width: WIDTH, height: HEIGHT + 8 }}>
        <svg width={WIDTH} height={HEIGHT} className="absolute inset-0" aria-hidden="true">
          {EDGES.map(([from, to]) => {
            const a = POS.get(from)!, b = POS.get(to)!;
            const on = lit.has(from) && lit.has(to);
            const y1 = a.y + H / 2, y2 = b.y + H / 2;
            // Inside one grade the line goes around the left side; otherwise from right edge to left edge.
            const d = a.col === b.col ? `M${a.x},${y1} C${a.x - 12},${y1} ${b.x - 12},${y2} ${b.x},${y2}` : `M${a.x + W},${y1} C${a.x + W + 14},${y1} ${b.x - 14},${y2} ${b.x},${y2}`;
            return <path key={`${from}-${to}`} d={d} fill="none" stroke="currentColor" strokeWidth={on ? 2.5 : 1} className={on ? 'text-blue-600' : 'text-slate-300'} opacity={on ? 1 : picked ? 0.35 : 0.7} />;
          })}
        </svg>
        {GRADES.map((g, i) => <p key={g} className="absolute top-2 text-xs font-semibold text-slate-600" style={{ left: 10 + i * (W + GAP_X), width: W }}>{vi ? `Lớp ${g}` : `Grade ${g}`}</p>)}
        {SKILLS.map((s) => {
          const p = POS.get(s.id)!;
          const st = STATUS[status[s.id] ?? 'new'];
          return (
            <button key={s.id} type="button" onClick={() => onPick(s.id)} aria-pressed={picked === s.id} title={`${vi ? s.vi : s.en} · ${vi ? st.vi : st.en}`}
              style={{ left: p.x, top: p.y, width: W, height: H }}
              className={`absolute flex items-center gap-1 rounded-lg border px-1.5 text-left text-[11px] font-medium leading-tight transition-opacity hover:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${st.box} ${picked === s.id ? 'ring-2 ring-blue-600' : ''} ${picked && !lit.has(s.id) ? 'opacity-50' : ''}`}>
              <st.Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="line-clamp-3">{vi ? s.vi : s.en}</span>
              <span className="sr-only">{vi ? st.vi : st.en}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
