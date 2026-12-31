import { useEffect, useRef, useState } from 'react';
import type { RefrigerationParameters, RefrigeratorFault } from '../simulations/refrigeration/model';
import { advanceRefrigeration, initialRefrigerationState, refrigerationMetrics } from '../simulations/refrigeration/model';
import type { SimulationProps } from '../types';
import { Callout, FlowArrows, FlowPath, groundShadow } from './shared';

const SETPOINT = 4;
const faults: { value: RefrigeratorFault; label: string }[] = [
  { value: 'none', label: 'Healthy system' },
  { value: 'seal', label: 'Worn door seal' },
  { value: 'airflow', label: 'Blocked condenser airflow' },
  { value: 'compressor', label: 'Failed compressor' },
];

// Verified against the vapor-compression cycle: each path is authored
// start = upstream port, end = downstream port, so FlowArrows always
// point the physically correct way without a manual "reverse" flag.
const PIPE_EVAPORATOR_TO_COMPRESSOR = 'M306 154V392H556V350'; // low-pressure vapor leaves the evaporator, returns to the compressor
const PIPE_COMPRESSOR_TO_CONDENSER = 'M600 306V200H582V166'; // compressor discharges hot, high-pressure vapor to the condenser
const PIPE_CONDENSER_TO_VALVE = 'M470 70H306'; // condenser rejects heat; warm high-pressure liquid leaves for the expansion valve
const PIPE_VALVE_TO_EVAPORATOR = 'M306 96V108'; // valve throttles the liquid; cold low-pressure mix enters the evaporator

export default function Refrigerator({ playing, speed, labels, flows, focus, onInspect }: SimulationProps) {
  const [parameters, setParameters] = useState<RefrigerationParameters>({ roomTemperature: 24, setpoint: SETPOINT, doorOpen: false, fault: 'none' });
  const [state, setState] = useState(initialRefrigerationState);
  const [flowTime, setFlowTime] = useState(0);
  const frame = useRef<number | undefined>(undefined);
  const last = useRef<number | undefined>(undefined);
  const paramsRef = useRef(parameters);
  paramsRef.current = parameters;

  useEffect(() => {
    if (!playing) { last.current = undefined; return; }
    const tick = (now: number) => {
      if (last.current !== undefined) {
        const realDt = Math.min(1, (now - last.current) / 1000);
        setState(current => advanceRefrigeration(current, paramsRef.current, realDt * speed * 40));
        setFlowTime(t => t + realDt * speed);
      }
      last.current = now;
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => { if (frame.current) cancelAnimationFrame(frame.current); };
  }, [playing, speed]);

  const metrics = refrigerationMetrics(state, parameters);
  const flowing = flows && metrics.running;
  const glow = (id: string) => focus === id ? 'cell-highlight' : '';
  const hotspot = (id: string) => ({ role: 'button' as const, tabIndex: 0, 'aria-label': `Inspect ${id}`, onClick: () => onInspect(id), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onInspect(id); } } });
  const callout = (id: string, x: number, y: number, dx: number, dy: number, text: string, align?: 'start' | 'end') => <Callout id={id} x={x} y={y} dx={dx} dy={dy} text={text} focus={focus} onInspect={onInspect} labels={labels} align={align}/>;

  return <div>
    <svg className="sim-scene" viewBox="0 0 760 460" role="img" aria-label="A cutaway refrigerator cabinet connected to a four-part refrigeration loop">
      <title>Refrigerator cycle</title>
      <desc>A refrigerator cabinet with an evaporator inside connects through tubing to a compressor, condenser and expansion valve outside, in a single loop: evaporator to compressor, compressor to condenser, condenser to expansion valve, and valve back to evaporator. Traveling arrows show which way refrigerant moves through each pipe; chevrons show heat entering the cabinet and leaving the condenser.</desc>
      <defs>
        <style>{'@keyframes spin{to{transform:rotate(360deg)}}@keyframes pulse{50%{opacity:.3}}@keyframes blade{to{transform:rotate(360deg)}}'}</style>
        <linearGradient id="r-body" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f5f7f1"/><stop offset=".45" stopColor="#dce4d7"/><stop offset="1" stopColor="#b7c3b1"/></linearGradient>
        <linearGradient id="r-door" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fbfcf7"/><stop offset=".6" stopColor="#eef2e9"/><stop offset="1" stopColor="#d2dbcb"/></linearGradient>
        <linearGradient id="r-handle" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#f3f4ef"/><stop offset=".5" stopColor="#aab6a4"/><stop offset="1" stopColor="#7d8c78"/></linearGradient>
        <radialGradient id="r-compressor" cx=".32" cy=".28" r=".85"><stop offset="0" stopColor="#5c9a7c"/><stop offset=".55" stopColor="#2d6b50"/><stop offset="1" stopColor="#1a4330"/></radialGradient>
        <radialGradient id="r-compressor-off" cx=".32" cy=".28" r=".85"><stop offset="0" stopColor="#c4cdbf"/><stop offset="1" stopColor="#8e9c89"/></radialGradient>
        <linearGradient id="r-shelf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#cfe3de" stopOpacity=".9"/><stop offset="1" stopColor="#9fc0b8" stopOpacity=".55"/></linearGradient>
        <linearGradient id="r-brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ecd3a0"/><stop offset="1" stopColor="#b9904f"/></linearGradient>
        <linearGradient id="r-merc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e5786a"/><stop offset="1" stopColor="#c23f30"/></linearGradient>
        <filter id="r-depth" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="10" stdDeviation="9" floodOpacity=".18"/></filter>
        <filter id="r-soft" x="-60%" y="-60%" width="220%" height="220%"><feDropShadow dx="0" dy="3" stdDeviation="3" floodOpacity=".22"/></filter>
      </defs>

      {groundShadow(390, 432, 330)}

      <g filter="url(#r-depth)">
        <rect x="50" y="40" width="280" height="372" rx="18" fill="url(#r-body)" stroke="#8a9a85" strokeWidth="2"/>
        <rect x="58" y="48" width="264" height="40" rx="6" fill="#e7ede2" opacity=".7"/>
        <path d="M66 58H306M66 68H306M66 78H306" stroke="#c3cfbc" strokeWidth="2" opacity=".6"/>
        <rect x="50" y="396" width="280" height="16" rx="4" fill="#7c8c77"/>
      </g>

      <g className={glow('insulation')} {...hotspot('insulation')} style={{ cursor: 'pointer' }}>
        <rect x="62" y="98" width="256" height="296" rx="10" fill="none" stroke="#c7b596" strokeWidth="5" strokeDasharray="1 7" opacity=".55"/>
      </g>

      <g className={glow('evaporator')} {...hotspot('evaporator')} style={{ cursor: 'pointer' }}>
        {[0, 1, 2, 3].map(i => <rect key={i} x={260 + i * 14} y="108" width="8" height="46" rx="3" fill="#bfe3de" stroke="#4f8f90" strokeWidth="1.5"/>)}
        {[0, 1, 2, 3].map(i => <circle key={i} cx={264 + i * 14} cy="118" r="1.6" fill="#fff" opacity={metrics.running ? .9 : .2}/>)}
      </g>
      <g transform="translate(90,190)" opacity={metrics.running ? 1 : .55}>
        <rect width="236" height="4" rx="2" fill="url(#r-shelf)"/>
        <rect x="14" y="-34" width="26" height="34" rx="3" fill="#e9eef0" stroke="#8a9a95"/>
        <ellipse cx="90" cy="-8" rx="17" ry="9" fill="#e7c383" stroke="#b9904f"/>
        <rect x="150" y="-24" width="40" height="24" rx="4" fill="#d9ece6" stroke="#6ba39b"/>
      </g>
      <rect x="90" y="270" width="236" height="4" rx="2" fill="url(#r-shelf)" opacity={metrics.running ? 1 : .55}/>

      {(metrics.heatLeak > 2) && <g opacity={Math.min(1, metrics.heatLeak / 40)}>
        {[0, 1, 2].map(i => <path key={i} d={`M${36 + i * 2} ${150 + i * 55} l18 -11 l-4 15 l11 -2 l-20 15 z`} fill="#c25a3f" style={{ animation: 'pulse 1.4s ease-in-out infinite' }}/>)}
      </g>}

      <g transform="translate(300,230) rotate(-44)" style={{ transformOrigin: '300px 230px', transition: 'transform .5s ease' }} opacity={parameters.doorOpen ? 1 : 0} pointerEvents="none">
        <path d="M0 -170 l-40 24 L-40 170 L0 170Z" fill="#dfe6da" opacity=".4"/>
      </g>
      <g transform={parameters.doorOpen ? 'translate(64,230) rotate(-46) translate(-64,-230)' : undefined} style={{ transition: 'transform .55s cubic-bezier(.3,0,.2,1)' }} filter="url(#r-soft)">
        <rect x="64" y="60" width="190" height="340" rx="12" fill="url(#r-door)" stroke="#9aab98" strokeWidth="1.5"/>
        <path d="M74 70H244" stroke="#fff" strokeOpacity=".6" strokeWidth="2"/>
        <rect x="232" y="190" width="9" height="56" rx="4" fill="url(#r-handle)" stroke="#6e7d6a"/>
      </g>

      <rect x="150" y="300" width="18" height="46" rx="3" fill="#e7ece2" stroke="#7f9483"/>
      <rect x="153" y="306" width="12" height={Math.max(3, 36 * (1 - (metrics.running ? .55 : .15)))} rx="2" fill="url(#r-merc)"/>
      <text x="176" y="328" fontSize="17" fontWeight="650" fill="#27392d">{state.temperature.toFixed(1)}°C</text>
      {callout('insulation', 180, 99, -70, -30, 'Insulated cabinet')}
      {callout('evaporator', 296, 118, 44, -28, 'Evaporator')}
      {callout('thermometer', 159, 300, -70, -14, 'Thermometer')}

      <g className={glow('compressor')} {...hotspot('compressor')} style={{ cursor: 'pointer' }} transform="translate(600,350)" filter="url(#r-soft)">
        <ellipse cy="46" rx="48" ry="10" fill="#1f2a20" opacity=".18"/>
        <circle r="44" fill={metrics.running ? 'url(#r-compressor)' : 'url(#r-compressor-off)'} stroke="#1a4330" strokeWidth="2"/>
        <ellipse cx="-14" cy="-16" rx="18" ry="11" fill="#fff" opacity=".22"/>
        {metrics.running && [0, 1, 2].map(i => <path key={i} d={`M${52 + i * 11} ${-15 - i * 5}Q${65 + i * 13} 0 ${52 + i * 11} ${15 + i * 5}`} stroke="#8aa89a" strokeWidth="2" fill="none" opacity={.55 - i * .13} style={{ animation: `pulse ${1 + i * .2}s ease-in-out infinite` }}/>)}
        <text textAnchor="middle" y="5" fontSize="11.5" fill="#fff" fontWeight="650">{metrics.running ? 'RUNNING' : 'IDLE'}</text>
      </g>
      {callout('compressor', 630, 322, 36, -30, 'Compressor')}

      <g className={glow('condenser')} {...hotspot('condenser')} style={{ cursor: 'pointer' }} transform="translate(470,70)">
        <path d="M0 0V96A14 14 0 0 0 28 96V0A14 14 0 0 1 56 0V96A14 14 0 0 0 84 96V0A14 14 0 0 1 112 0V96" fill="none" stroke="#c76a3f" strokeWidth="7" strokeLinecap="round"/>
        <path d="M0 0V96A14 14 0 0 0 28 96V0A14 14 0 0 1 56 0V96A14 14 0 0 0 84 96V0A14 14 0 0 1 112 0V96" fill="none" stroke="#f0a876" strokeWidth="2" opacity=".6" transform="translate(-1,-1)"/>
        <g transform="translate(140,50)" opacity={parameters.fault === 'airflow' ? .35 : 1}>
          <circle r="26" fill="#eef2ea" stroke="#5e8c86" strokeWidth="2"/>
          <g style={metrics.running && parameters.fault !== 'airflow' ? { animation: 'blade 1s linear infinite', transformOrigin: 'center' } : undefined}>
            {[0, 120, 240].map(a => <path key={a} d="M0 0Q6 -16 0 -24Q-6 -16 0 0" fill="#5e8c86" transform={`rotate(${a})`}/>)}
          </g>
          <circle r="4" fill="#3f6a63"/>
          {parameters.fault === 'airflow' && <path d="M-20 -20L20 20M20 -20L-20 20" stroke="#a34532" strokeWidth="4" strokeLinecap="round"/>}
        </g>
      </g>
      {callout('condenser', 526, 70, 30, -40, 'Condenser')}
      {callout('fan', 610, 120, 40, 10, 'Air circulation')}
      {(metrics.heatRejected > 2) && parameters.fault !== 'airflow' && <g opacity={Math.min(1, metrics.heatRejected / 120)}>
        {[0, 1].map(i => <path key={i} d={`M${560 + i * 18} 46 l11 -15 l2 9 l9 -6 l-7 20 z`} fill="#c76a3f" style={{ animation: 'pulse 1.2s ease-in-out infinite' }}/>)}
      </g>}

      <g className={glow('expansion')} {...hotspot('expansion')} style={{ cursor: 'pointer' }}>
        <path d="M294 66H318L306 96Z" fill="url(#r-brass)" stroke="#8a6a35" strokeWidth="1.5"/>
      </g>
      {callout('expansion', 306, 66, -22, -32, 'Expansion valve', 'end')}

      <FlowPath path={PIPE_EVAPORATOR_TO_COMPRESSOR} tint="#49b3a0"/>
      <FlowPath path={PIPE_COMPRESSOR_TO_CONDENSER} tint="#e2793f"/>
      <FlowPath path={PIPE_CONDENSER_TO_VALVE} tint="#d9a23f"/>
      <FlowPath path={PIPE_VALVE_TO_EVAPORATOR} tint="#6fa8d8" width={6}/>
      <FlowArrows path={PIPE_EVAPORATOR_TO_COMPRESSOR} color="#2f8a79" elapsed={flowTime} active={flowing} count={4}/>
      <FlowArrows path={PIPE_COMPRESSOR_TO_CONDENSER} color="#c85d28" elapsed={flowTime} active={flowing} count={3}/>
      <FlowArrows path={PIPE_CONDENSER_TO_VALVE} color="#b6811f" elapsed={flowTime} active={flowing} count={3}/>
      <FlowArrows path={PIPE_VALVE_TO_EVAPORATOR} color="#3f7ab8" elapsed={flowTime} active={flowing} count={1} size={5}/>

      <g className={glow('thermostat')} {...hotspot('thermostat')} style={{ cursor: 'pointer' }} transform="translate(250,340)">
        <rect width="24" height="30" rx="4" fill="#fafbf5" stroke="#8d9a8a" strokeWidth="1.5"/>
        <circle cx="12" cy="15" r="6" fill={metrics.running ? '#236b51' : '#c7cfc0'}/>
      </g>
      {callout('thermostat', 262, 340, 20, -24, 'Thermostat')}
    </svg>

    <div className="sim-controls">
      <label className="control-field"><span>Room temperature</span><input type="range" min={16} max={38} value={parameters.roomTemperature} onChange={e => setParameters(p => ({ ...p, roomTemperature: Number(e.target.value) }))}/><output>{parameters.roomTemperature}°C</output></label>
      <label className="toggle-control"><input type="checkbox" checked={parameters.doorOpen} onChange={e => setParameters(p => ({ ...p, doorOpen: e.target.checked }))}/>Door open</label>
      <label className="control-field"><span>Fault</span><select value={parameters.fault} onChange={e => setParameters(p => ({ ...p, fault: e.target.value as RefrigeratorFault }))}>{faults.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}</select></label>
    </div>
    <div className="metric-strip">
      <div className="metric"><span>Cabinet</span><strong>{state.temperature.toFixed(1)}°C</strong></div>
      <div className="metric"><span>Compressor</span><strong>{metrics.power.toFixed(0)} W</strong></div>
      <div className="metric"><span>Cooling rate</span><strong>{metrics.cooling.toFixed(0)} W</strong></div>
      <div className="metric"><span>Heat leak</span><strong>{metrics.heatLeak.toFixed(0)} W</strong></div>
    </div>
    <p className="sim-note">Illustrative lumped thermal model: 12 kJ/K cabinet mass, fixed compressor power and a simplified coefficient of performance. Arrows trace the refrigerant loop: evaporator → compressor → condenser → expansion valve → evaporator. Not a product specification.</p>
  </div>;
}
