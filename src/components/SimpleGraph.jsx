import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import './SimpleGraph.css';

const clamp = (value, min, max) => (value < min ? min : value > max ? max : value);

function buildSmoothPath(points, minY, maxY, curved) {
  if (!points.length) return '';
  if (points.length === 1) return `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  if (!curved) {
    return points
      .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`)
      .join(' ');
  }

  let path = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i === 0 ? i : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = clamp(p1.y + (p2.y - p0.y) / 6, minY, maxY);
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = clamp(p2.y - (p3.y - p1.y) / 6, minY, maxY);

    path += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return path;
}

const GRID_DASH = {
  solid: undefined,
  dashed: '4 4',
  dotted: '1.5 4',
};

const SimpleGraph = ({
  data = [],
  lineColor = '#5ee4f6',
  dotColor = '#8fa3ff',
  width = '100%',
  height = 190,
  animationDuration = 1.6,
  showGrid = true,
  gridStyle = 'dashed',
  gridLines = 'horizontal',
  gridLineThickness = 1,
  showDots = true,
  dotSize = 4.5,
  dotHoverGlow = true,
  curved = true,
  gradientFade = true,
  graphLineThickness = 2.5,
  calculatePercentageDifference = false,
  animateOnScroll = true,
  valueSuffix = '',
  className = '',
  ariaLabel = 'Trend line graph',
}) => {
  const rootRef = useRef(null);
  const pathRef = useRef(null);
  const [drawn, setDrawn] = useState(!animateOnScroll);
  const [pathLength, setPathLength] = useState(0);
  const [activeIndex, setActiveIndex] = useState(null);

  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const gradientId = `sg-grad-${uid}`;
  const glowId = `sg-glow-${uid}`;

  const cleanData = useMemo(
    () =>
      (Array.isArray(data) ? data : [])
        .map((item, index) => ({
          label: item?.label != null ? String(item.label) : `${index + 1}`,
          value: Number(item?.value),
        }))
        .filter((item) => Number.isFinite(item.value)),
    [data],
  );

  const viewWidth = 480;
  const viewHeight = Math.max(120, Number(height) || 190);
  const padLeft = 36;
  const padRight = 16;
  const padTop = 18;
  const padBottom = 26;
  const plotW = viewWidth - padLeft - padRight;
  const plotH = viewHeight - padTop - padBottom;
  const baseY = padTop + plotH;

  const { points, minVal, maxVal, linePath, areaPath, yTicks } = useMemo(() => {
    if (!cleanData.length) {
      return { points: [], minVal: 0, maxVal: 100, linePath: '', areaPath: '', yTicks: [0, 50, 100] };
    }
    const values = cleanData.map((d) => d.value);
    const rawMin = Math.min(...values);
    const rawMax = Math.max(...values);
    const span = rawMax - rawMin;
    const pad = span === 0 ? Math.max(5, Math.abs(rawMax) * 0.15 || 10) : span * 0.18;
    const computedMin = rawMin >= 0 && rawMin - pad < 0 ? 0 : Math.floor(rawMin - pad);
    const computedMax = Math.ceil(rawMax + pad);
    const safeRange = Math.max(1, computedMax - computedMin);

    const mapped = cleanData.map((item, index) => {
      const x = cleanData.length === 1 ? padLeft + plotW / 2 : padLeft + (index / (cleanData.length - 1)) * plotW;
      const y = padTop + (1 - (item.value - computedMin) / safeRange) * plotH;
      return { ...item, x, y };
    });

    const line = buildSmoothPath(mapped, padTop, baseY, curved);
    const area =
      mapped.length > 1
        ? `${line} L ${mapped[mapped.length - 1].x.toFixed(2)} ${baseY.toFixed(2)} L ${mapped[0].x.toFixed(2)} ${baseY.toFixed(2)} Z`
        : '';

    const midVal = Math.round((computedMin + computedMax) / 2);
    return {
      points: mapped,
      minVal: computedMin,
      maxVal: computedMax,
      linePath: line,
      areaPath: area,
      yTicks: [computedMax, midVal, computedMin],
    };
  }, [cleanData, plotW, plotH, baseY, curved]);

  useLayoutEffect(() => {
    if (!pathRef.current) {
      setPathLength(0);
      return;
    }
    try {
      const length = pathRef.current.getTotalLength();
      setPathLength(Number.isFinite(length) ? length : 0);
    } catch {
      setPathLength(0);
    }
  }, [linePath]);

  useEffect(() => {
    const reducedMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (reducedMotion || !animateOnScroll) {
      setDrawn(true);
      return undefined;
    }
    const node = rootRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setDrawn(true);
      return undefined;
    }
    let raf = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          raf = requestAnimationFrame(() => setDrawn(true));
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(node);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [animateOnScroll]);

  if (!points.length) {
    return null;
  }

  const resolvedIndex = activeIndex !== null && points[activeIndex] ? activeIndex : points.length - 1;
  const activePoint = points[resolvedIndex];
  const prevValue = resolvedIndex > 0 ? points[resolvedIndex - 1].value : points[0].value;
  const delta = activePoint.value - prevValue;
  const pctDiff = prevValue !== 0 ? ((delta / Math.abs(prevValue)) * 100) : 0;
  const showH = showGrid && (gridLines === 'horizontal' || gridLines === 'both');
  const showV = showGrid && (gridLines === 'vertical' || gridLines === 'both');
  const dashArray = GRID_DASH[gridStyle] || undefined;

  return (
    <div
      ref={rootRef}
      className={`simple-graph ${drawn ? 'is-drawn' : ''} ${className}`.trim()}
      style={{ width }}
    >
      <div className="simple-graph__readout" aria-live="polite">
        <span className="simple-graph__label">{activePoint.label}</span>
        <strong className="simple-graph__value">
          {activePoint.value}
          {valueSuffix}
        </strong>
        {calculatePercentageDifference && resolvedIndex > 0 && (
          <span className={`simple-graph__delta ${delta >= 0 ? 'is-up' : 'is-down'}`}>
            {delta >= 0 ? '▲' : '▼'} {Math.abs(pctDiff).toFixed(1)}%
          </span>
        )}
      </div>

      <svg
        className="simple-graph__svg"
        viewBox={`0 0 ${viewWidth} ${viewHeight}`}
        role="img"
        aria-label={ariaLabel}
        preserveAspectRatio="xMidYMid meet"
        onMouseLeave={() => setActiveIndex(null)}
      >
        <defs>
          {gradientFade && (
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={lineColor} stopOpacity="0.32" />
              <stop offset="100%" stopColor={lineColor} stopOpacity="0" />
            </linearGradient>
          )}
          {dotHoverGlow && (
            <filter id={glowId} x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          )}
        </defs>

        {showH &&
          yTicks.map((tick, idx) => {
            const y = padTop + (1 - (tick - minVal) / Math.max(1, maxVal - minVal)) * plotH;
            return (
              <g key={`h-${idx}`}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={viewWidth - padRight}
                  y2={y}
                  className="simple-graph__grid-line"
                  strokeWidth={gridLineThickness}
                  strokeDasharray={dashArray}
                />
                <text x={padLeft - 8} y={y + 3} textAnchor="end" className="simple-graph__axis-text">
                  {tick}
                  {valueSuffix}
                </text>
              </g>
            );
          })}

        {showV &&
          points.map((point, idx) => (
            <line
              key={`v-${idx}`}
              x1={point.x}
              y1={padTop}
              x2={point.x}
              y2={baseY}
              className="simple-graph__grid-line"
              strokeWidth={gridLineThickness}
              strokeDasharray={dashArray}
            />
          ))}

        {activeIndex !== null && points[activeIndex] && (
          <line
            x1={points[activeIndex].x}
            y1={padTop}
            x2={points[activeIndex].x}
            y2={baseY}
            className="simple-graph__cursor"
          />
        )}

        {gradientFade && areaPath && (
          <path
            d={areaPath}
            fill={`url(#${gradientId})`}
            className="simple-graph__area"
            style={{
              opacity: drawn ? 1 : 0,
              transition: `opacity ${Math.max(0.3, animationDuration * 0.7)}s ease`,
            }}
          />
        )}

        <path
          ref={pathRef}
          d={linePath}
          fill="none"
          stroke={lineColor}
          strokeWidth={graphLineThickness}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="simple-graph__line"
          style={
            pathLength
              ? {
                  strokeDasharray: pathLength,
                  strokeDashoffset: drawn ? 0 : pathLength,
                  transition: `stroke-dashoffset ${animationDuration}s cubic-bezier(0.22, 1, 0.36, 1)`,
                }
              : undefined
          }
        />

        {points.map((point, idx) => {
          const isActive = idx === activeIndex;
          return (
            <g key={`pt-${idx}`} className="simple-graph__point-group">
              {showDots && (
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={isActive ? dotSize + 2 : dotSize}
                  fill={isActive ? lineColor : dotColor}
                  stroke="#0d1628"
                  strokeWidth={1.75}
                  filter={isActive && dotHoverGlow ? `url(#${glowId})` : undefined}
                  className="simple-graph__dot"
                  style={{
                    opacity: drawn ? 1 : 0,
                    transition: `opacity 0.35s ease ${(idx / Math.max(1, points.length - 1)) * animationDuration * 0.65}s, r 0.18s ease`,
                  }}
                />
              )}
              <circle
                cx={point.x}
                cy={point.y}
                r={14}
                fill="transparent"
                className="simple-graph__hit"
                tabIndex={0}
                role="button"
                aria-label={`${point.label}: ${point.value}${valueSuffix}`}
                onMouseEnter={() => setActiveIndex(idx)}
                onFocus={() => setActiveIndex(idx)}
                onBlur={() => setActiveIndex(null)}
              />
              <text x={point.x} y={viewHeight - 6} textAnchor="middle" className="simple-graph__x-text">
                {point.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export default SimpleGraph;
