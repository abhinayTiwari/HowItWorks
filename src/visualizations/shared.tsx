import { useMemo, type KeyboardEvent } from 'react';

/** A leader-line label tied to a component, matching the "inspect a part"
 * language used across lessons. Click or press Enter/Space to open the
 * shared component inspector; hidden entirely when labels are off. */
export function Callout({ x, y, dx, dy, text, id, focus, onInspect, labels, align }: {
  x: number; y: number; dx: number; dy: number; text: string; id: string;
  focus?: string; onInspect: (id: string) => void; labels: boolean; align?: 'start' | 'end';
}) {
  if (!labels) return null;
  const tx = x + dx;
  const ty = y + dy;
  const anchorEnd = align ? align === 'end' : dx < 0;
  const width = Math.max(58, text.length * 6.1 + 16);
  const boxX = anchorEnd ? tx - width : tx;
  const click = () => onInspect(id);
  const key = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); click(); } };
  return <g className={`callout${focus === id ? ' cell-highlight' : ''}`} role="button" tabIndex={0} aria-label={`Inspect ${text}`} onClick={click} onKeyDown={key}>
    <path d={`M${x} ${y}L${tx} ${ty}`} className="callout-line"/>
    <circle cx={x} cy={y} r="2.6" className="callout-dot"/>
    <rect x={boxX} y={ty - 9} width={width} height="18" rx="4" className="callout-box"/>
    <text x={boxX + width / 2} y={ty + 4} textAnchor="middle" className="callout-text">{text}</text>
  </g>;
}

export function groundShadow(cx: number, cy: number, rx: number) {
  return <ellipse cx={cx} cy={cy} rx={rx} ry={rx * .06} className="ground-shadow"/>;
}

/** Parse a straight-segment path (M/L/H/V, absolute, space-separated) into
 * its vertices. Flow paths are authored with these commands only so a
 * point and direction at any fraction of the route can be found exactly,
 * without a hidden headless-DOM path measurement. */
export function polylinePoints(d: string): { x: number; y: number }[] {
  const points: { x: number; y: number }[] = [];
  let x = 0;
  let y = 0;
  const tokens = d.match(/[MLHV][^MLHV]*/gi) ?? [];
  for (const token of tokens) {
    const cmd = token[0].toUpperCase();
    const nums = token.slice(1).trim().split(/[\s,]+/).filter(Boolean).map(Number);
    if (cmd === 'M' || cmd === 'L') { [x, y] = nums; points.push({ x, y }); }
    else if (cmd === 'H') { x = nums[0]; points.push({ x, y }); }
    else if (cmd === 'V') { y = nums[0]; points.push({ x, y }); }
  }
  return points;
}

/** Point and heading (degrees) at fraction t (0-1) along a polyline's total length. */
export function pointAt(points: { x: number; y: number }[], t: number): { x: number; y: number; angle: number } {
  const segments = points.slice(1).map((p, i) => ({ a: points[i], b: p, len: Math.hypot(p.x - points[i].x, p.y - points[i].y) }));
  const total = segments.reduce((sum, s) => sum + s.len, 0);
  let remaining = Math.max(0, Math.min(1, t)) * total;
  for (const seg of segments) {
    if (remaining <= seg.len || seg === segments[segments.length - 1]) {
      const frac = seg.len > 0 ? remaining / seg.len : 0;
      return {
        x: seg.a.x + (seg.b.x - seg.a.x) * frac,
        y: seg.a.y + (seg.b.y - seg.a.y) * frac,
        angle: Math.atan2(seg.b.y - seg.a.y, seg.b.x - seg.a.x) * 180 / Math.PI,
      };
    }
    remaining -= seg.len;
  }
  const last = points[points.length - 1] ?? { x: 0, y: 0 };
  return { x: last.x, y: last.y, angle: 0 };
}

/** A directional chevron train that physically travels a verified flow
 * path at a constant pixels/second rate (so a short and a long pipe both
 * read as "the same fluid moving," rather than one lap per fixed time).
 * `elapsed` is the caller's own animation clock in seconds, so motion
 * always matches the play/pause and speed controls exactly. */
export function FlowArrows({ path, color, count = 3, elapsed, pxPerSec = 70, active, size = 7 }: {
  path: string; color: string; count?: number; elapsed: number; pxPerSec?: number; active: boolean; size?: number;
}) {
  const points = useMemo(() => polylinePoints(path), [path]);
  const total = useMemo(() => points.slice(1).reduce((sum, p, i) => sum + Math.hypot(p.x - points[i].x, p.y - points[i].y), 0), [points]);
  if (!active || total === 0) return null;
  const duration = total / pxPerSec;
  return <g fill={color} stroke="#2d4134" strokeWidth=".6" strokeOpacity=".35">
    {Array.from({ length: count }, (_, i) => {
      const t = ((elapsed / duration + i / count) % 1 + 1) % 1;
      const { x, y, angle } = pointAt(points, t);
      return <path key={i} d={`M${-size} ${-size * .72}L${size} 0L${-size} ${size * .72}Z`} transform={`translate(${x},${y}) rotate(${angle})`}/>;
    })}
  </g>;
}

/** The static pipe/wire body a FlowArrows run travels along. */
export function FlowPath({ path, tint, width = 8 }: { path: string; tint: string; width?: number }) {
  return <g fill="none" strokeLinecap="round">
    <path d={path} stroke="#2d4134" strokeWidth={width + 1.6} opacity=".15"/>
    <path d={path} stroke={tint} strokeWidth={width} opacity=".32"/>
  </g>;
}
