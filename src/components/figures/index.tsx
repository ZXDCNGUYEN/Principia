import React, { Suspense, lazy } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import type { FigProps } from './common';
import type { FigureSpec } from '../../data/lectureFigures';

type Loader = () => Promise<{ default: React.ComponentType<FigProps> }>;
const from = <M extends Record<string, unknown>>(load: () => Promise<M>, name: keyof M): Loader => () => load().then((m) => ({ default: m[name] as React.ComponentType<FigProps> }));

const G = () => import('./FigGraph');
const A = () => import('./FigArray');
const M = () => import('./FigMath');
const P = () => import('./FigPhysics');
const C = () => import('./FigChem');
const X = () => import('./FigMisc');
const S = () => import('../SimulationsView');

const LOADERS: Record<string, Loader> = {
  graph: from(G, 'GraphFig'), tree: from(G, 'TreeFig'), dsu: from(G, 'DsuFig'), segtree: from(G, 'SegTreeFig'), fenwick: from(G, 'FenwickFig'), trie: from(G, 'TrieFig'),
  prefix: from(A, 'PrefixFig'), bsearch: from(A, 'BinarySearchFig'), twoptr: from(A, 'TwoPointersFig'), monostack: from(A, 'MonoStackFig'), lis: from(A, 'LisFig'), string: from(A, 'StringFig'), bits: from(A, 'BitsFig'), dptable: from(A, 'DpTableFig'), sort: from(A, 'SortFig'), grid: from(A, 'GridFig'),
  plot: from(M, 'PlotFig'), modclock: from(M, 'ModClockFig'), pascal: from(M, 'PascalFig'), lattice: from(M, 'LatticeFig'), triangle: from(M, 'TriangleFig'), unitcircle: from(M, 'UnitCircleFig'), complex: from(M, 'ComplexFig'), matrix: from(M, 'MatrixFig'), venn: from(M, 'VennFig'), dice: from(M, 'DiceFig'), sequence: from(M, 'SequenceFig'),
  spring: from(P, 'SpringFig'), wave: from(P, 'WaveFig'), lens: from(P, 'LensFig'), circuit: from(P, 'CircuitFig'), orbit: from(P, 'OrbitFig'), decay: from(P, 'DecayFig'), gas: from(P, 'GasFig'), incline: from(P, 'InclineFig'), collision: from(P, 'CollisionFig'), energy: from(P, 'EnergyLevelFig'), doubleslit: from(P, 'DoubleSlitFig'), field: from(P, 'FieldFig'), motion: from(P, 'MotionGraphFig'),
  atom: from(C, 'AtomFig'), trend: from(C, 'TrendFig'), titration: from(C, 'TitrationFig'), kinetics: from(C, 'KineticsFig'), equilibrium: from(C, 'EquilibriumFig'), vsepr: from(C, 'VseprFig'), balance: from(C, 'BalanceFig'), cell: from(C, 'CellFig'), alkane: from(C, 'AlkaneFig'),
  hull: from(X, 'ConvexHullFig'), complexity: from(X, 'ComplexityFig'), regression: from(X, 'RegressionFig'), kmeans: from(X, 'KMeansFig'),
  projectile: from(S, 'Projectile'), pendulum: from(S, 'Pendulum'), sortbars: from(S, 'Sorting'), pathfinding: from(S, 'Pathfinding'),
};

const cache = new Map<string, React.LazyExoticComponent<React.ComponentType<FigProps>>>();
function componentFor(type: string) {
  if (!LOADERS[type]) return null;
  if (!cache.has(type)) cache.set(type, lazy(LOADERS[type]));
  return cache.get(type)!;
}

export const FIGURE_TYPES = Object.keys(LOADERS);

class FigBoundary extends React.Component<{ children: React.ReactNode; vi: boolean }, { err: boolean }> {
  state = { err: false };
  static getDerivedStateFromError() { return { err: true }; }
  render() { return this.state.err ? <p className="text-sm text-rose-600">{this.props.vi ? 'Không hiển thị được hình này.' : 'This figure failed to load.'}</p> : this.props.children; }
}

export const LectureFigure: React.FC<{ spec: FigureSpec; vi: boolean; index?: number }> = ({ spec, vi, index }) => {
  const Comp = componentFor(spec.type);
  if (!Comp) return null;
  return (
    <figure className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/50 p-4">
      <figcaption className="flex items-start gap-2 text-sm font-semibold text-slate-900">
        <ImageIcon className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
        <span>{index !== undefined ? `${vi ? 'Hình' : 'Figure'} ${index + 1}. ` : ''}{vi ? spec.vi : spec.en}</span>
      </figcaption>
      <FigBoundary vi={vi}>
        <Suspense fallback={<div className="h-48 animate-pulse rounded-xl bg-slate-100" />}>
          <Comp vi={vi} args={spec.args ?? {}} />
        </Suspense>
      </FigBoundary>
    </figure>
  );
};

export const LectureFigures: React.FC<{ specs: FigureSpec[]; vi: boolean }> = ({ specs, vi }) => (
  <div className="space-y-4">{specs.map((s, i) => <LectureFigure key={`${s.type}-${i}`} spec={s} vi={vi} index={i} />)}</div>
);
