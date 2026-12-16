import React, { useMemo, useRef, useState } from 'react';
import { ArrowRight, Download, Eye, EyeOff, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import {
  evaluateExpression,
  findIntersectionsInRange,
  findRootsInRange,
  GRAPH_PRESETS,
  numericalDerivative,
  numericalIntegral,
  parseMathExpression,
  type GraphPreset,
  type Point2D,
} from '../utils/mathGraph';
import { localizePresetTitle } from '../i18n/content';
import { useI18n } from '../i18n/core';
import type { Subject } from '../utils/socraticEngine';
import { MathGraphCanvas, type GraphViewport } from './MathGraphCanvas';

interface MathGraphViewProps {
  initialExpression?: string;
  onStartTutorFromGraph: (subject: Subject, problemText: string) => void;
}

const DEFAULT_VIEWPORT: GraphViewport = {
  xMin: -6,
  xMax: 6,
  yMin: -5,
  yMax: 5,
};

export const MathGraphView: React.FC<MathGraphViewProps> = ({
  initialExpression,
  onStartTutorFromGraph,
}) => {
  const { t, lang } = useI18n();
  const [fExpr, setFExpr] = useState(initialExpression || 'x^3 - 3x');
  const [gExpr, setGExpr] = useState('');
  const [hExpr, setHExpr] = useState('');

  const [showF, setShowF] = useState(true);
  const [showG, setShowG] = useState(true);
  const [showH, setShowH] = useState(true);

  const [viewport, setViewport] = useState<GraphViewport>(DEFAULT_VIEWPORT);
  const [showDerivative, setShowDerivative] = useState(true);
  const [tangentX, setTangentX] = useState(1);

  const [showIntegral, setShowIntegral] = useState(false);
  const [integralA, setIntegralA] = useState(0);
  const [integralB, setIntegralB] = useState(2);
  const [showKeyPoints, setShowKeyPoints] = useState(true);

  const [hoverPoint, setHoverPoint] = useState<Point2D | null>(null);
  const [tutorSubject, setTutorSubject] = useState<Subject>('calculus');
  const svgExportRef = useRef<SVGSVGElement | null>(null);

  const fParse = useMemo(() => parseMathExpression(fExpr), [fExpr]);
  const gParse = useMemo(
    () => (gExpr.trim() ? parseMathExpression(gExpr) : { ok: true as const }),
    [gExpr]
  );
  const hParse = useMemo(
    () => (hExpr.trim() ? parseMathExpression(hExpr) : { ok: true as const }),
    [hExpr]
  );

  const fx0 = useMemo(() => evaluateExpression(fExpr, tangentX), [fExpr, tangentX]);
  const dfx0 = useMemo(() => numericalDerivative(fExpr, tangentX), [fExpr, tangentX]);
  const areaVal = useMemo(
    () => (showIntegral ? numericalIntegral(fExpr, integralA, integralB) : null),
    [showIntegral, fExpr, integralA, integralB]
  );

  const roots = useMemo(
    () =>
      showKeyPoints && showF && fParse.ok
        ? findRootsInRange(fExpr, viewport.xMin, viewport.xMax, 6)
        : [],
    [showKeyPoints, showF, fParse.ok, fExpr, viewport.xMin, viewport.xMax]
  );

  const intersections = useMemo(
    () =>
      showKeyPoints && showF && showG && fParse.ok && gExpr.trim() && gParse.ok
        ? findIntersectionsInRange(fExpr, gExpr, viewport.xMin, viewport.xMax, 6)
        : [],
    [showKeyPoints, showF, showG, fParse.ok, gParse.ok, fExpr, gExpr, viewport.xMin, viewport.xMax]
  );

  const handleDownloadSvg = () => {
    const svg = svgExportRef.current;
    if (!svg) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'principia-graph.svg';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleZoom = (factor: number) => {
    const cx = (viewport.xMin + viewport.xMax) / 2;
    const cy = (viewport.yMin + viewport.yMax) / 2;
    const halfX = ((viewport.xMax - viewport.xMin) / 2) * factor;
    const halfY = ((viewport.yMax - viewport.yMin) / 2) * factor;
    setViewport({
      xMin: cx - halfX,
      xMax: cx + halfX,
      yMin: cy - halfY,
      yMax: cy + halfY,
    });
  };

  const applyPreset = (preset: GraphPreset) => {
    setTutorSubject(preset.subject);
    setFExpr(preset.fExpr);
    setShowF(true);
    setGExpr(preset.gExpr || '');
    setShowG(Boolean(preset.gExpr));
    setHExpr('');
    setShowDerivative(Boolean(preset.showDerivative));
    setShowIntegral(Boolean(preset.showIntegral));
    if (preset.integralBounds) {
      setIntegralA(preset.integralBounds[0]);
      setIntegralB(preset.integralBounds[1]);
    }
    setTangentX((preset.xMin + preset.xMax) / 2);
    setViewport({
      xMin: preset.xMin,
      xMax: preset.xMax,
      yMin: preset.yMin,
      yMax: preset.yMax,
    });
  };

  const handleAskTutor = () => {
    if (!fExpr.trim() || !fParse.ok) return;
    const prompt = showIntegral
      ? t('graph.promptIntegral', { f: fExpr, a: integralA, b: integralB })
      : tutorSubject === 'it'
      ? t('graph.promptIt', { f: fExpr })
      : t('graph.promptDefault', { f: fExpr, x0: Number(tangentX.toFixed(2)) });
    onStartTutorFromGraph(tutorSubject, prompt);
  };

  return (
    <div className="mx-auto max-w-[1360px] px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-950">
            {t('graph.title')}
          </h1>
          <p className="text-sm text-slate-600">
            {t('graph.desc')}
          </p>
        </div>

        <button
          type="button"
          disabled={!fParse.ok || !fExpr.trim()}
          onClick={handleAskTutor}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50 transition-colors whitespace-nowrap self-start sm:self-auto shrink-0"
        >
          <span>{t('graph.tutorOnF')}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Stage: Plot Canvas & Readouts */}
        <section className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 font-mono tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#1D4ED8]" aria-hidden="true" />
                f(x)
              </span>
              {gExpr.trim() && showG && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#059669]" aria-hidden="true" />
                  g(x)
                </span>
              )}
              {hExpr.trim() && showH && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#D97706]" aria-hidden="true" />
                  h(x)
                </span>
              )}
              {showDerivative && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#7C3AED]" aria-hidden="true" />
                  f&apos;(x)
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="hidden sm:inline font-mono text-xs text-slate-500 tabular-nums mr-2">
                {hoverPoint
                  ? `(${hoverPoint.x.toFixed(2)}, ${hoverPoint.y.toFixed(2)})`
                  : t('graph.dragToPan')}
              </span>

              <button
                type="button"
                onClick={() => handleZoom(0.75)}
                aria-label={t('graph.zoomIn')}
                className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <ZoomIn className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handleZoom(1.33)}
                aria-label={t('graph.zoomOut')}
                className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <ZoomOut className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setViewport(DEFAULT_VIEWPORT)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('common.reset')}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadSvg}
                aria-label={t('graph.downloadSvg')}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">SVG</span>
              </button>
            </div>
          </div>

          <MathGraphCanvas
            curves={[
              { id: 'f', label: 'f(x)', expression: fExpr, color: '#1D4ED8', visible: showF },
              { id: 'g', label: 'g(x)', expression: gExpr, color: '#059669', visible: showG },
              { id: 'h', label: 'h(x)', expression: hExpr, color: '#D97706', visible: showH },
            ]}
            viewport={viewport}
            onViewportChange={setViewport}
            showDerivative={showDerivative}
            tangentX={tangentX}
            showIntegral={showIntegral}
            integralA={integralA}
            integralB={integralB}
            roots={roots}
            intersections={intersections}
            svgExportRef={svgExportRef}
            height={440}
            onHoverPoint={setHoverPoint}
          />

          {/* Live Calculus Readouts */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            <div className="rounded-lg bg-slate-50 px-3.5 py-2.5">
              <div className="text-[11px] text-slate-500">{t('graph.tracePoint')}</div>
              <div className="font-mono text-sm font-semibold text-slate-950 tabular-nums">
                {tangentX.toFixed(2)}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 px-3.5 py-2.5">
              <div className="text-[11px] text-slate-500">{t('graph.value')}</div>
              <div className="font-mono text-sm font-semibold text-slate-950 tabular-nums">
                {fx0 !== null ? fx0.toFixed(3) : t('graph.undef')}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 px-3.5 py-2.5">
              <div className="text-[11px] text-slate-500">{t('graph.slope')}</div>
              <div className="font-mono text-sm font-semibold text-slate-950 tabular-nums">
                {dfx0 !== null ? dfx0.toFixed(3) : t('graph.undef')}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 px-3.5 py-2.5">
              <div className="text-[11px] text-slate-500">
                {t('graph.integral', { a: integralA, b: integralB })}
              </div>
              <div className="font-mono text-sm font-semibold text-slate-950 tabular-nums">
                {showIntegral
                  ? areaVal !== null
                    ? areaVal.toFixed(4)
                    : t('graph.undef')
                  : t('graph.off')}
              </div>
            </div>
          </div>

          {showKeyPoints && (roots.length > 0 || intersections.length > 0) && (
            <div className="rounded-lg bg-slate-50 px-3.5 py-2.5 flex flex-wrap items-center gap-x-6 gap-y-1.5 text-xs text-slate-600">
              {roots.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-medium text-emerald-800">{t('graph.roots')}</span>
                  <span className="font-mono tabular-nums text-slate-900">
                    {roots.map((r) => r.x.toFixed(2)).join(', ')}
                  </span>
                </div>
              )}
              {intersections.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-medium text-amber-800">f(x)=g(x):</span>
                  <span className="font-mono tabular-nums text-slate-900">
                    {intersections
                      .map((p) => `(${p.x.toFixed(2)}, ${p.y.toFixed(2)})`)
                      .join(', ')}
                  </span>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Right Control Deck */}
        <aside className="lg:col-span-4 space-y-5">
          {/* Function Inputs */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-slate-950">
                {t('graph.functions')}
              </h2>
              <span className="text-xs text-slate-500">{t('graph.supports')}</span>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="graph-expr-f"
                    className="font-mono text-xs font-medium text-[#1D4ED8]"
                  >
                    f(x) =
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowF((v) => !v)}
                    aria-label={showF ? t('graph.hide', { f: 'f(x)' }) : t('graph.show', { f: 'f(x)' })}
                    className="text-slate-500 hover:text-slate-900 p-1"
                  >
                    {showF ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  </button>
                </div>
                <input
                  id="graph-expr-f"
                  type="text"
                  value={fExpr}
                  onChange={(e) => setFExpr(e.target.value)}
                  placeholder={t('graph.example', { expr: 'x^3 - 3x' })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
                {!fParse.ok && (
                  <p className="text-xs text-amber-700">{fParse.error}</p>
                )}
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="graph-expr-g"
                    className="font-mono text-xs font-medium text-[#059669]"
                  >
                    g(x) = {t('graph.optional')}
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowG((v) => !v)}
                    aria-label={showG ? t('graph.hide', { f: 'g(x)' }) : t('graph.show', { f: 'g(x)' })}
                    className="text-slate-500 hover:text-slate-900 p-1"
                  >
                    {showG ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  </button>
                </div>
                <input
                  id="graph-expr-g"
                  type="text"
                  value={gExpr}
                  onChange={(e) => setGExpr(e.target.value)}
                  placeholder={t('graph.example', { expr: '2x - 1' })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
                {gExpr.trim() && !gParse.ok && (
                  <p className="text-xs text-amber-700">{gParse.error}</p>
                )}
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="graph-expr-h"
                    className="font-mono text-xs font-medium text-[#D97706]"
                  >
                    h(x) = {t('graph.optional')}
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowH((v) => !v)}
                    aria-label={showH ? t('graph.hide', { f: 'h(x)' }) : t('graph.show', { f: 'h(x)' })}
                    className="text-slate-500 hover:text-slate-900 p-1"
                  >
                    {showH ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  </button>
                </div>
                <input
                  id="graph-expr-h"
                  type="text"
                  value={hExpr}
                  onChange={(e) => setHExpr(e.target.value)}
                  placeholder={t('graph.example', { expr: 'sin(x)' })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
                {hExpr.trim() && !hParse.ok && (
                  <p className="text-xs text-amber-700">{hParse.error}</p>
                )}
              </div>
            </div>
          </div>

          {/* Calculus Analysis Controls */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="font-display text-base font-semibold text-slate-950">
              {t('graph.calcTools')}
            </h2>

            <div className="space-y-3">
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <span className="text-sm text-slate-800">
                  {t('graph.derivTangent')}
                </span>
                <input
                  type="checkbox"
                  checked={showDerivative}
                  onChange={(e) => setShowDerivative(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                />
              </label>

              {showDerivative && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <label htmlFor="tangent-x-slider">{t('graph.tangentPos')}</label>
                    <span className="font-mono tabular-nums font-medium text-slate-900">
                      {tangentX.toFixed(2)}
                    </span>
                  </div>
                  <input
                    id="tangent-x-slider"
                    type="range"
                    min={viewport.xMin}
                    max={viewport.xMax}
                    step={Math.max(0.01, (viewport.xMax - viewport.xMin) / 200)}
                    value={tangentX}
                    onChange={(e) => setTangentX(Number(e.target.value))}
                    className="w-full accent-blue-700"
                  />
                </div>
              )}

              <div className="pt-2 border-t border-slate-100 space-y-3">
                <label className="flex items-center justify-between gap-3 cursor-pointer">
                  <span className="text-sm text-slate-800">
                    {t('graph.shadeIntegral')}
                  </span>
                  <input
                    type="checkbox"
                    checked={showIntegral}
                    onChange={(e) => setShowIntegral(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                  />
                </label>

                {showIntegral && (
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label
                        htmlFor="integral-bound-a"
                        className="block text-xs text-slate-600"
                      >
                        {t('graph.lowerBound')}
                      </label>
                      <input
                        id="integral-bound-a"
                        type="number"
                        step="0.25"
                        value={integralA}
                        onChange={(e) => setIntegralA(Number(e.target.value))}
                        className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-xs text-slate-900 tabular-nums"
                      />
                    </div>
                    <div className="space-y-1">
                      <label
                        htmlFor="integral-bound-b"
                        className="block text-xs text-slate-600"
                      >
                        {t('graph.upperBound')}
                      </label>
                      <input
                        id="integral-bound-b"
                        type="number"
                        step="0.25"
                        value={integralB}
                        onChange={(e) => setIntegralB(Number(e.target.value))}
                        className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-xs text-slate-900 tabular-nums"
                      />
                    </div>
                  </div>
                )}
              </div>
              <div className="pt-2 border-t border-slate-100">
                <label className="flex items-center justify-between gap-3 cursor-pointer">
                  <span className="text-sm text-slate-800">
                    {t('graph.rootsIntersections')}
                  </span>
                  <input
                    type="checkbox"
                    checked={showKeyPoints}
                    onChange={(e) => setShowKeyPoints(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Curated STEM Presets */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="font-display text-base font-semibold text-slate-950">
              {t('graph.presets')}
            </h2>
            <div className="space-y-2">
              {GRAPH_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className="w-full text-left rounded-lg bg-slate-50 px-3.5 py-2.5 hover:bg-slate-100 transition-colors space-y-0.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900">
                      {localizePresetTitle(preset.id, preset.title, lang)}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {t(`subjects.${preset.subject}`)}
                    </span>
                  </div>
                  <div className="font-mono text-[11px] text-blue-700 truncate">
                    f(x) = {preset.fExpr}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
