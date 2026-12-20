import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';

export interface FigProps {
  vi: boolean;
  /** Widget options from the lecture's figure list. */
  args: Record<string, unknown>;
}

export const str = (v: unknown, d: string) => (typeof v === 'string' ? v : d);
export const num = (v: unknown, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

export const Slider: React.FC<{ label: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (v: number) => void }> = ({ label, value, min, max, step = 1, unit = '', onChange }) => (
  <label className="block min-w-[140px] flex-1 text-xs">
    <span className="flex justify-between text-slate-600"><span>{label}</span><span className="font-mono text-slate-950">{Number.isInteger(step) ? value : value.toFixed(String(step).split('.')[1]?.length ?? 2)}{unit}</span></span>
    <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-blue-600" />
  </label>
);

export const TextInput: React.FC<{ label: string; value: string; onChange: (v: string) => void; mono?: boolean; className?: string }> = ({ label, value, onChange, mono = true, className = '' }) => (
  <label className={`flex min-w-0 flex-1 items-center gap-2 text-xs text-slate-600 ${className}`}>
    <span className="shrink-0">{label}</span>
    <input value={value} onChange={(e) => onChange(e.target.value)} className={`min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-950 ${mono ? 'font-mono' : ''}`} />
  </label>
);

export const Btn: React.FC<{ onClick: () => void; children: React.ReactNode; active?: boolean; title?: string; disabled?: boolean }> = ({ onClick, children, active, title, disabled }) => (
  <button type="button" title={title} aria-label={title} disabled={disabled} onClick={onClick}
    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition disabled:opacity-40 ${active ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'}`}>
    {children}
  </button>
);

export const Seg: React.FC<{ value: string; options: Array<[string, string]>; onChange: (v: string) => void }> = ({ value, options, onChange }) => (
  <div className="inline-flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1" role="radiogroup">
    {options.map(([v, label]) => (
      <button key={v} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)} className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${value === v ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-slate-950'}`}>{label}</button>
    ))}
  </div>
);

/** Step-through controls for algorithm traces. */
export function useStepper(total: number, speedMs = 700) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const last = Math.max(0, total - 1);
  useEffect(() => { setStep((s) => Math.min(s, last)); }, [last]);
  useEffect(() => {
    if (!playing) return;
    if (step >= last) { setPlaying(false); return; }
    const id = setTimeout(() => setStep((s) => Math.min(last, s + 1)), speedMs);
    return () => clearTimeout(id);
  }, [playing, step, last, speedMs]);
  return { step, setStep, playing, setPlaying, last };
}

export const StepperBar: React.FC<{ s: ReturnType<typeof useStepper>; vi: boolean; caption?: React.ReactNode }> = ({ s, vi, caption }) => (
  <div className="flex flex-wrap items-center gap-2">
    <Btn title={vi ? 'Về đầu' : 'Reset'} onClick={() => { s.setPlaying(false); s.setStep(0); }}><RotateCcw className="h-3.5 w-3.5" /></Btn>
    <Btn title={vi ? 'Lùi' : 'Back'} disabled={s.step === 0} onClick={() => s.setStep(Math.max(0, s.step - 1))}><SkipBack className="h-3.5 w-3.5" /></Btn>
    <Btn title={s.playing ? (vi ? 'Dừng' : 'Pause') : vi ? 'Chạy' : 'Play'} active={s.playing} onClick={() => { if (s.step >= s.last) s.setStep(0); s.setPlaying(!s.playing); }}>{s.playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}</Btn>
    <Btn title={vi ? 'Bước tiếp' : 'Next'} disabled={s.step >= s.last} onClick={() => s.setStep(Math.min(s.last, s.step + 1))}><SkipForward className="h-3.5 w-3.5" /></Btn>
    <span className="font-mono text-xs text-slate-500">{s.step + 1}/{s.last + 1}</span>
    {caption && <span className="min-w-0 flex-1 text-sm text-slate-800">{caption}</span>}
  </div>
);

/** Shared drag helper for SVG points in a viewBox. */
export function useSvgDrag(onMove: (i: number, x: number, y: number) => void) {
  const ref = useRef<SVGSVGElement | null>(null);
  const drag = useRef<number | null>(null);
  const toLocal = (e: React.PointerEvent) => {
    const svg = ref.current!;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    const m = svg.getScreenCTM();
    const p = m ? pt.matrixTransform(m.inverse()) : pt;
    return [p.x, p.y] as const;
  };
  return {
    ref,
    start: (i: number) => (e: React.PointerEvent) => { drag.current = i; (e.target as Element).setPointerCapture?.(e.pointerId); },
    move: (e: React.PointerEvent) => { if (drag.current === null) return; const [x, y] = toLocal(e); onMove(drag.current, x, y); },
    end: () => { drag.current = null; },
  };
}

export const Panel: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`rounded-xl border border-slate-200 bg-slate-50/60 p-3 ${className}`}>{children}</div>
);

export const Note: React.FC<{ children: React.ReactNode }> = ({ children }) => <p className="text-xs leading-relaxed text-slate-600">{children}</p>;

/** Parses "1 2, 2 3 5, ..." into edges [u, v, w?]. */
export function parseEdges(text: string): Array<[number, number, number]> {
  return text.split(/[,;\n]/).map((p) => p.trim().split(/\s+/).map(Number)).filter((a) => a.length >= 2 && a.every(Number.isFinite)).map((a) => [a[0], a[1], a[2] ?? 1]);
}

export const parseNums = (text: string) => text.split(/[\s,;]+/).map(Number).filter(Number.isFinite);
