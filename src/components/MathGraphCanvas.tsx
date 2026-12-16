import React, { useMemo, useRef, useState } from 'react';
import {
  evaluateExpression,
  findNiceGridStep,
  numericalDerivative,
  sampleDerivativePoints,
  sampleFunctionPoints,
  type Point2D,
} from '../utils/mathGraph';

export interface GraphCurveInput {
  id: string;
  label: string;
  expression: string;
  color: string;
  visible: boolean;
}

export interface GraphViewport {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
}

interface MathGraphCanvasProps {
  curves: GraphCurveInput[];
  viewport: GraphViewport;
  onViewportChange: (next: GraphViewport) => void;
  showDerivative?: boolean;
  tangentX?: number;
  showIntegral?: boolean;
  integralA?: number;
  integralB?: number;
  roots?: Point2D[];
  intersections?: Point2D[];
  svgExportRef?: React.RefObject<SVGSVGElement | null>;
  height?: number;
  onHoverPoint?: (pt: Point2D | null) => void;
}

const SVG_WIDTH = 720;

function formatTick(val: number): string {
  if (Math.abs(val) < 1e-9) return '0';
  if (Math.abs(val) >= 1000 || Math.abs(val) < 0.01) {
    return val.toExponential(1);
  }
  const rounded = Math.round(val * 1000) / 1000;
  return String(rounded);
}

function buildPolylinePath(
  segments: Point2D[][],
  toSvgX: (x: number) => number,
  toSvgY: (y: number) => number
): string {
  return segments
    .map((seg) =>
      seg
        .map((pt, idx) => {
          const sx = toSvgX(pt.x).toFixed(2);
          const sy = toSvgY(pt.y).toFixed(2);
          return `${idx === 0 ? 'M' : 'L'}${sx},${sy}`;
        })
        .join(' ')
    )
    .join(' ');
}

export const MathGraphCanvas: React.FC<MathGraphCanvasProps> = ({
  curves,
  viewport,
  onViewportChange,
  showDerivative = false,
  tangentX = 0,
  showIntegral = false,
  integralA = 0,
  integralB = 2,
  roots = [],
  intersections = [],
  svgExportRef,
  height = 420,
  onHoverPoint,
}) => {
  const internalSvgRef = useRef<SVGSVGElement>(null);
  const setSvgNode = (node: SVGSVGElement | null) => {
    internalSvgRef.current = node;
    if (svgExportRef) {
      svgExportRef.current = node;
    }
  };
  const dragRef = useRef<{
    active: boolean;
    startClientX: number;
    startClientY: number;
    startViewport: GraphViewport;
  } | null>(null);

  const [hoverSvg, setHoverSvg] = useState<{ sx: number; sy: number; x: number; y: number } | null>(
    null
  );

  const { xMin, xMax, yMin, yMax } = viewport;
  const xSpan = Math.max(1e-6, xMax - xMin);
  const ySpan = Math.max(1e-6, yMax - yMin);

  const toSvgX = (x: number) => ((x - xMin) / xSpan) * SVG_WIDTH;
  const toSvgY = (y: number) => height - ((y - yMin) / ySpan) * height;
  const toMathX = (sx: number) => xMin + (sx / SVG_WIDTH) * xSpan;
  const toMathY = (sy: number) => yMax - (sy / height) * ySpan;

  const grid = useMemo(() => {
    const xStep = findNiceGridStep(xSpan, 8);
    const yStep = findNiceGridStep(ySpan, 6);

    const xLines: number[] = [];
    const startX = Math.ceil(xMin / xStep) * xStep;
    for (let x = startX; x <= xMax + xStep * 0.01; x += xStep) {
      xLines.push(Math.round(x * 1e9) / 1e9);
    }

    const yLines: number[] = [];
    const startY = Math.ceil(yMin / yStep) * yStep;
    for (let y = startY; y <= yMax + yStep * 0.01; y += yStep) {
      yLines.push(Math.round(y * 1e9) / 1e9);
    }

    return { xLines, yLines };
  }, [xMin, xMax, yMin, yMax, xSpan, ySpan]);

  const primaryCurve = curves[0];

  const curvePaths = useMemo(() => {
    return curves.map((curve) => {
      if (!curve.visible || !curve.expression.trim()) {
        return { ...curve, d: '' };
      }
      const segments = sampleFunctionPoints(curve.expression, xMin, xMax, yMin, yMax, 340);
      return {
        ...curve,
        d: buildPolylinePath(segments, toSvgX, toSvgY),
      };
    });
  }, [curves, xMin, xMax, yMin, yMax, height]);

  const derivativePath = useMemo(() => {
    if (!showDerivative || !primaryCurve?.visible || !primaryCurve.expression.trim()) {
      return '';
    }
    const segs = sampleDerivativePoints(
      primaryCurve.expression,
      xMin,
      xMax,
      yMin,
      yMax,
      280
    );
    return buildPolylinePath(segs, toSvgX, toSvgY);
  }, [showDerivative, primaryCurve, xMin, xMax, yMin, yMax, height]);

  const tangentGeometry = useMemo(() => {
    if (!showDerivative || !primaryCurve?.visible || !primaryCurve.expression.trim()) {
      return null;
    }
    const y0 = evaluateExpression(primaryCurve.expression, tangentX);
    const slope = numericalDerivative(primaryCurve.expression, tangentX);
    if (y0 === null || slope === null) return null;
    const dx = xSpan * 0.25;
    const x1 = tangentX - dx;
    const y1 = y0 + slope * (x1 - tangentX);
    const x2 = tangentX + dx;
    const y2 = y0 + slope * (x2 - tangentX);
    return {
      x0: tangentX,
      y0,
      slope,
      sx0: toSvgX(tangentX),
      sy0: toSvgY(y0),
      sx1: toSvgX(x1),
      sy1: toSvgY(y1),
      sx2: toSvgX(x2),
      sy2: toSvgY(y2),
    };
  }, [showDerivative, primaryCurve, tangentX, xMin, xMax, yMin, yMax, xSpan, height]);

  const integralAreaPath = useMemo(() => {
    if (!showIntegral || !primaryCurve?.visible || !primaryCurve.expression.trim()) {
      return '';
    }
    const lo = Math.min(integralA, integralB);
    const hi = Math.max(integralA, integralB);
    if (hi - lo < 1e-6) return '';

    const steps = 100;
    const pts: Array<{ sx: number; sy: number }> = [];
    for (let i = 0; i <= steps; i++) {
      const x = lo + ((hi - lo) * i) / steps;
      const y = evaluateExpression(primaryCurve.expression, x);
      if (y === null) return '';
      const clampedY = Math.max(yMin - ySpan, Math.min(yMax + ySpan, y));
      pts.push({ sx: toSvgX(x), sy: toSvgY(clampedY) });
    }
    if (pts.length < 2) return '';
    const baseY = toSvgY(0);
    const topStr = pts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.sx.toFixed(2)},${p.sy.toFixed(2)}`)
      .join(' ');
    return `${topStr} L${pts[pts.length - 1].sx.toFixed(2)},${baseY.toFixed(2)} L${pts[0].sx.toFixed(2)},${baseY.toFixed(2)} Z`;
  }, [showIntegral, primaryCurve, integralA, integralB, xMin, xMax, yMin, yMax, ySpan, height]);

  const axisX = toSvgY(0);
  const axisY = toSvgX(0);

  const getRelativePoint = (clientX: number, clientY: number) => {
    const svg = internalSvgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const sx = ((clientX - rect.left) / rect.width) * SVG_WIDTH;
    const sy = ((clientY - rect.top) / rect.height) * height;
    return { sx, sy, rect };
  };

  return (
    <div className="relative select-none rounded-lg border border-slate-200 bg-white overflow-hidden">
      <svg
        ref={setSvgNode}
        viewBox={`0 0 ${SVG_WIDTH} ${height}`}
        className="w-full h-auto block cursor-grab active:cursor-grabbing touch-none"
        role="img"
        aria-label="Interactive mathematical function coordinate graph"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          dragRef.current = {
            active: true,
            startClientX: e.clientX,
            startClientY: e.clientY,
            startViewport: viewport,
          };
        }}
        onPointerMove={(e) => {
          const rel = getRelativePoint(e.clientX, e.clientY);
          if (dragRef.current?.active && rel) {
            const dxPx = e.clientX - dragRef.current.startClientX;
            const dyPx = e.clientY - dragRef.current.startClientY;
            const sv = dragRef.current.startViewport;
            const sxSpan = sv.xMax - sv.xMin;
            const sySpan = sv.yMax - sv.yMin;
            const dxMath = (dxPx / rel.rect.width) * sxSpan;
            const dyMath = (dyPx / rel.rect.height) * sySpan;
            onViewportChange({
              xMin: sv.xMin - dxMath,
              xMax: sv.xMax - dxMath,
              yMin: sv.yMin + dyMath,
              yMax: sv.yMax + dyMath,
            });
            return;
          }

          if (rel) {
            const mx = toMathX(rel.sx);
            const my = toMathY(rel.sy);
            const curveY =
              primaryCurve?.visible && primaryCurve.expression
                ? evaluateExpression(primaryCurve.expression, mx)
                : null;
            const snappedY = curveY !== null && curveY >= yMin && curveY <= yMax ? curveY : my;
            const snappedSy =
              curveY !== null && curveY >= yMin && curveY <= yMax ? toSvgY(curveY) : rel.sy;
            setHoverSvg({ sx: rel.sx, sy: snappedSy, x: mx, y: snappedY });
            onHoverPoint?.({ x: mx, y: snappedY });
          }
        }}
        onPointerUp={(e) => {
          if (dragRef.current?.active) {
            dragRef.current = null;
          }
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
        }}
        onPointerLeave={() => {
          setHoverSvg(null);
          onHoverPoint?.(null);
        }}
      >
        <rect x={0} y={0} width={SVG_WIDTH} height={height} fill="var(--color-white)" />

        {/* Vertical gridlines */}
        {grid.xLines.map((xVal) => {
          const sx = toSvgX(xVal);
          const isZero = Math.abs(xVal) < 1e-9;
          return (
            <g key={`gx-${xVal}`}>
              <line
                x1={sx}
                y1={0}
                x2={sx}
                y2={height}
                stroke={isZero ? 'var(--color-slate-500)' : 'var(--color-slate-200)'}
                strokeWidth={isZero ? 1.5 : 1}
              />
              {!isZero && sx > 18 && sx < SVG_WIDTH - 18 && (
                <text
                  x={sx}
                  y={axisX >= 14 && axisX <= height - 18 ? axisX + 14 : height - 6}
                  textAnchor="middle"
                  fontSize="10"
                  fontFamily="IBM Plex Mono, monospace"
                  fill="var(--color-slate-500)"
                >
                  {formatTick(xVal)}
                </text>
              )}
            </g>
          );
        })}

        {/* Horizontal gridlines */}
        {grid.yLines.map((yVal) => {
          const sy = toSvgY(yVal);
          const isZero = Math.abs(yVal) < 1e-9;
          return (
            <g key={`gy-${yVal}`}>
              <line
                x1={0}
                y1={sy}
                x2={SVG_WIDTH}
                y2={sy}
                stroke={isZero ? 'var(--color-slate-500)' : 'var(--color-slate-200)'}
                strokeWidth={isZero ? 1.5 : 1}
              />
              {!isZero && sy > 12 && sy < height - 12 && (
                <text
                  x={axisY >= 28 && axisY <= SVG_WIDTH - 18 ? axisY - 6 : 8}
                  y={sy + 3.5}
                  textAnchor={axisY >= 28 && axisY <= SVG_WIDTH - 18 ? 'end' : 'start'}
                  fontSize="10"
                  fontFamily="IBM Plex Mono, monospace"
                  fill="var(--color-slate-500)"
                >
                  {formatTick(yVal)}
                </text>
              )}
            </g>
          );
        })}

        {/* Definite Integral Area Shading */}
        {integralAreaPath && (
          <path d={integralAreaPath} fill="rgba(29, 78, 216, 0.14)" stroke="none" />
        )}

        {/* Derivative curve */}
        {derivativePath && (
          <path
            d={derivativePath}
            fill="none"
            stroke="#7C3AED"
            strokeWidth={1.8}
            strokeDasharray="5 4"
            strokeLinecap="round"
          />
        )}

        {/* Primary & Secondary Function Curves */}
        {curvePaths.map(
          (curve) =>
            curve.d && (
              <path
                key={curve.id}
                d={curve.d}
                fill="none"
                stroke={curve.color}
                strokeWidth={curve.id === 'f' ? 2.5 : 2.1}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )
        )}

        {/* Roots & Intersection Markers */}
        {roots.map((pt, idx) => {
          const sx = toSvgX(pt.x);
          const sy = toSvgY(pt.y);
          if (sx < 0 || sx > SVG_WIDTH || sy < 0 || sy > height) return null;
          return (
            <circle
              key={`root-${idx}`}
              cx={sx}
              cy={sy}
              r={4.5}
              fill="var(--color-white)"
              stroke="#059669"
              strokeWidth={2}
            />
          );
        })}
        {intersections.map((pt, idx) => {
          const sx = toSvgX(pt.x);
          const sy = toSvgY(pt.y);
          if (sx < 0 || sx > SVG_WIDTH || sy < 0 || sy > height) return null;
          return (
            <circle
              key={`ix-${idx}`}
              cx={sx}
              cy={sy}
              r={4.5}
              fill="var(--color-white)"
              stroke="#D97706"
              strokeWidth={2}
            />
          );
        })}

        {/* Tangent Line & Marker at x0 */}
        {tangentGeometry && (
          <g>
            <line
              x1={tangentGeometry.sx1}
              y1={tangentGeometry.sy1}
              x2={tangentGeometry.sx2}
              y2={tangentGeometry.sy2}
              stroke="#DC2626"
              strokeWidth={1.8}
              strokeDasharray="4 3"
            />
            <circle
              cx={tangentGeometry.sx0}
              cy={tangentGeometry.sy0}
              r={4.5}
              fill="#DC2626"
              stroke="var(--color-white)"
              strokeWidth={1.5}
            />
          </g>
        )}

        {/* Pointer Hover Crosshair */}
        {hoverSvg && (
          <g pointerEvents="none">
            <line
              x1={hoverSvg.sx}
              y1={0}
              x2={hoverSvg.sx}
              y2={height}
              stroke="var(--color-slate-400)"
              strokeWidth={1}
              strokeDasharray="2 3"
            />
            <circle
              cx={hoverSvg.sx}
              cy={hoverSvg.sy}
              r={3.5}
              fill="var(--color-slate-900)"
              stroke="var(--color-white)"
              strokeWidth={1.5}
            />
          </g>
        )}
      </svg>
    </div>
  );
};
