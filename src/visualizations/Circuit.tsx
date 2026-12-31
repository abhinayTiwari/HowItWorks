import { useEffect, useMemo, useRef, useState } from 'react';
import type { CircuitFault, CircuitParameters } from '../simulations/circuit/model';
import { circuitMetrics, initialCircuitState, instantaneousCircuit } from '../simulations/circuit/model';
import type { SimulationProps } from '../types';
import { Callout, groundShadow, pointAt, polylinePoints } from './shared';

const faults: { value: CircuitFault; label: string }[] = [{ value: 'none', label: 'Healthy filament' }, { value: 'open-filament', label: 'Broken filament' }];

// A single closed loop, traced clockwise: up from the supply, right across
// the top through the switch, down the right side through the bulb, and
// back along the bottom — one continuous wire, no gaps.
const LOOP = 'M96 288L96 96L480 96L480 288L96 288';
const MARKER_BASE_T = [0.08, 0.33, 0.58, 0.83];
const AMPLITUDE_PX = 40;

/** AC current markers: real household current doesn't travel steadily one
 * way, it sloshes back and forth and reverses every half-cycle. Position is
 * driven directly by the instantaneous current (continuous, so it eases
 * through zero with no jump), and each marker flips to face the other way
 * exactly when the current sign flips. */
function CurrentMarkers({ loop, normalized, color, active }: { loop: string; normalized: number; color: string; active: boolean }) {
  const points = useMemo(() => polylinePoints(loop), [loop]);
  const total = useMemo(() => points.slice(1).reduce((sum, p, i) => sum + Math.hypot(p.x - points[i].x, p.y - points[i].y), 0), [points]);
  if (!active || total === 0) return null;
  const ampFrac = AMPLITUDE_PX / total;
  return <g fill={color} stroke="#1c3a2c" strokeWidth=".6" strokeOpacity=".4">
    {MARKER_BASE_T.map(base => {
      const t = ((base + normalized * ampFrac) % 1 + 1) % 1;
      const { x, y, angle } = pointAt(points, t);
      const facing = angle + (normalized < 0 ? 180 : 0);
      return <path key={base} d="M-7 -5L7 0L-7 5Z" transform={`translate(${x},${y}) rotate(${facing})`}/>;
    })}
  </g>;
}

export default function Circuit({ playing, speed, labels, flows, reducedMotion, focus, onInspect }: SimulationProps) {
  const [parameters, setParameters] = useState<CircuitParameters>({ voltage: 120, switchClosed: true, fault: 'none' });
  const [state, setState] = useState(initialCircuitState);
  const frame = useRef<number | undefined>(undefined);
  const last = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!playing || reducedMotion) { last.current = undefined; return; }
    const tick = (now: number) => {
      if (last.current !== undefined) {
        const dt = Math.min(.2, (now - last.current) / 1000) * speed;
        setState(current => ({ elapsed: current.elapsed + dt }));
      }
      last.current = now;
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => { if (frame.current) cancelAnimationFrame(frame.current); };
  }, [playing, speed, reducedMotion]);

  const metrics = circuitMetrics(parameters);
  const live = instantaneousCircuit(parameters, state.elapsed);
  const glow = (id: string) => focus === id ? 'cell-highlight' : '';
  const hotspot = (id: string) => ({ role: 'button' as const, tabIndex: 0, 'aria-label': `Inspect ${id}`, onClick: () => onInspect(id), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onInspect(id); } } });
  const callout = (id: string, x: number, y: number, dx: number, dy: number, text: string) => <Callout id={id} x={x} y={y} dx={dx} dy={dy} text={text} focus={focus} onInspect={onInspect} labels={labels}/>;
  const brightness = metrics.closed ? Math.min(1, metrics.power / 150) : 0;
  const peakCurrent = metrics.current * Math.SQRT2;
  const normalizedCurrent = metrics.closed && peakCurrent > 0 ? live.i / peakCurrent : 0;

  return <div>
    <svg className="sim-scene" viewBox="0 0 600 340" role="img" aria-label="A supply, switch and lamp connected in a loop">
      <title>Household AC circuit</title>
      <desc>A wall-mounted AC supply connects through a toggle switch to a pendant lamp and back around a single closed loop. Markers on the wire slide back and forth and flip direction with the real alternating current cycle, instead of flowing one way; the glass bulb glows according to its electrical power.</desc>
      <defs>
        <radialGradient id="bulb-glow"><stop offset="0%" stopColor="#ffdf8a" stopOpacity={brightness}/><stop offset="100%" stopColor="#ffdf8a" stopOpacity="0"/></radialGradient>
        <linearGradient id="c-wire" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c7a062"/><stop offset=".5" stopColor="#9c773f"/><stop offset="1" stopColor="#7a5c2e"/></linearGradient>
        <linearGradient id="c-plate" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fbfbf7"/><stop offset="1" stopColor="#dde2d6"/></linearGradient>
        <linearGradient id="c-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fffdf3" stopOpacity=".95"/><stop offset=".6" stopColor="#fdf3d4" stopOpacity=".65"/><stop offset="1" stopColor="#e9dcb0" stopOpacity=".4"/></linearGradient>
        <linearGradient id="c-brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e3c383"/><stop offset="1" stopColor="#a9802f"/></linearGradient>
        <filter id="c-depth" x="-40%" y="-40%" width="200%" height="200%"><feDropShadow dx="0" dy="6" stdDeviation="6" floodOpacity=".18"/></filter>
      </defs>

      {groundShadow(130, 318, 70)}

      <path d={LOOP} fill="none" stroke="#2d4134" strokeWidth="8.6" opacity=".14"/>
      <path d={LOOP} fill="none" stroke="url(#c-wire)" strokeWidth="7" strokeLinecap="round"/>
      <path d={LOOP} fill="none" stroke="#ecd9ab" strokeWidth="1.6" opacity=".5"/>
      <CurrentMarkers loop={LOOP} normalized={normalizedCurrent} color="#2f8a5f" active={flows && metrics.closed}/>

      <g className={glow('supply')} {...hotspot('supply')} style={{ cursor: 'pointer' }} transform="translate(96,288)" filter="url(#c-depth)">
        <rect x="-34" y="-34" width="68" height="68" rx="10" fill="url(#c-plate)" stroke="#9aab98" strokeWidth="1.5"/>
        <circle r="22" fill="#fdfdf9" stroke="#b28e4e" strokeWidth="2.5"/>
        <path d="M-12 0Q-6 -12 0 0T12 0" fill="none" stroke="#b28e4e" strokeWidth="2.4"/>
        <circle cx="-26" cy="-26" r="2.2" fill="#8d9a8a"/><circle cx="26" cy="26" r="2.2" fill="#8d9a8a"/>
      </g>
      {callout('supply', 96, 254, -56, -14, 'AC supply')}

      <g className={glow('switch')} {...hotspot('switch')} style={{ cursor: 'pointer' }} transform="translate(288,96)" filter="url(#c-depth)">
        <rect x="-26" y="-42" width="52" height="84" rx="9" fill="url(#c-plate)" stroke="#9aab98" strokeWidth="1.5"/>
        <rect x="-13" y="-26" width="26" height="52" rx="7" fill="#eef1e9" stroke="#8d9a8a"/>
        <rect x="-9" y={parameters.switchClosed ? -20 : 2} width="18" height="20" rx="5" fill="#cfd6c8" stroke="#5c6f67" style={{ transition: 'y .25s ease' }}/>
        <circle cx="-16" cy="48" r="2" fill="#8d9a8a"/><circle cx="16" cy="48" r="2" fill="#8d9a8a"/>
      </g>
      {callout('switch', 288, 54, 0, -30, 'Switch contacts')}

      <g className={glow('bulb')} {...hotspot('bulb')} style={{ cursor: 'pointer' }} transform="translate(480,190)">
        <rect x="-10" y="-94" width="20" height="10" rx="2" fill="url(#c-plate)" stroke="#8d9a8a"/>
        <circle r="48" fill="url(#bulb-glow)"/>
        <path d="M-9 -54Q-30 -40 -30 -10Q-30 26 0 38Q30 26 30 -10Q30 -40 9 -54Z" fill="url(#c-glass)" stroke="#c9b270" strokeWidth="1.5"/>
        <g className={glow('filament')} {...hotspot('filament')} style={{ cursor: 'pointer' }}>
          {parameters.fault === 'open-filament'
            ? <path d="M-10 -14V2L2 -6" fill="none" stroke="#b68331" strokeWidth="2.2" strokeLinecap="round"/>
            : <path d="M-11 -16V0L0 -16V0L11 -16V0" fill="none" stroke={metrics.closed ? '#f0b53f' : '#b68331'} strokeWidth="2.6" strokeLinecap="round" style={metrics.closed && flows ? { filter: 'drop-shadow(0 0 4px #f0b53f)' } : undefined}/>}
        </g>
        <path d="M-14 -56H-8M7 -62H13" stroke="#fff" strokeOpacity=".6" strokeWidth="2"/>
        <g transform="translate(0,-64)">
          {[0, 1, 2, 3].map(i => <rect key={i} x="-11" y={-4 + i * 4} width="22" height="3" rx="1" fill="url(#c-brass)" stroke="#8a6a35" strokeWidth=".4"/>)}
        </g>
      </g>
      {callout('bulb', 480, 142, 46, -24, 'Lamp')}
      {callout('filament', 480, 190, -64, 50, 'Resistive filament')}

      <text x="240" y="330" textAnchor="middle" fontSize="15" fontWeight="650" fill="#2d4134">{metrics.closed ? `${metrics.current.toFixed(2)} A rms` : 'Open circuit'}</text>
    </svg>

    <div className="sim-controls">
      <label className="control-field"><span>Supply voltage</span><input type="range" min={100} max={240} step={10} value={parameters.voltage} onChange={e => setParameters(p => ({ ...p, voltage: Number(e.target.value) }))}/><output>{parameters.voltage} V rms</output></label>
      <label className="toggle-control"><input type="checkbox" checked={parameters.switchClosed} onChange={e => setParameters(p => ({ ...p, switchClosed: e.target.checked }))}/>Switch closed</label>
      <label className="control-field"><span>Fault</span><select value={parameters.fault} onChange={e => setParameters(p => ({ ...p, fault: e.target.value as CircuitFault }))}>{faults.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}</select></label>
    </div>
    <div className="metric-strip">
      <div className="metric"><span>Current</span><strong>{metrics.current.toFixed(2)} A</strong></div>
      <div className="metric"><span>Power</span><strong>{metrics.power.toFixed(0)} W</strong></div>
      <div className="metric"><span>Resistance</span><strong>144 Ω</strong></div>
      <div className="metric"><span>Path</span><strong>{metrics.closed ? 'Complete' : 'Open'}</strong></div>
    </div>
    <p className="sim-note">Ideal sinusoidal AC supply with a fixed 144 Ω resistive filament. Readouts are RMS values; the markers' back-and-forth motion is slowed and symbolic, but its timing and reversal genuinely follow the instantaneous current, not real electron speed.</p>
  </div>;
}
