import { useEffect, useRef, useState } from 'react';
import type { PlumbingParameters } from '../simulations/plumbing/model';
import { advancePlumbing, BOWL_SEAL, initialPlumbingState, startFlush, TANK_CAPACITY } from '../simulations/plumbing/model';
import type { SimulationProps } from '../types';
import { Callout, FlowArrows, groundShadow } from './shared';

const phaseLabel: Record<string, string> = { ready: 'Ready', flush: 'Flushing', siphon: 'Siphoning', refill: 'Refilling' };

// Each path is authored start = upstream, end = downstream, matching the
// real water route, so FlowArrows always point the correct way.
const PIPE_SUPPLY_TO_TANK = 'M60 420L60 270L68 258L76 254L140 254L152 235L160 210'; // pressurized supply rises into the tank
const PIPE_FLAPPER_TO_BOWL = 'M218 208L218 256'; // water released by the flapper drops straight into the bowl
const PIPE_SIPHON = 'M268 310L307 308L320 278L310 246L282 236'; // the priming siphon draws bowl water up and over the trapway hump

export default function Toilet({ playing, speed, labels, flows, focus, onInspect }: SimulationProps) {
  const [parameters, setParameters] = useState<PlumbingParameters>({ pressure: 50, leakingFlapper: false });
  const [state, setState] = useState(initialPlumbingState);
  const [flowTime, setFlowTime] = useState(0);
  const frame = useRef<number | undefined>(undefined);
  const last = useRef<number | undefined>(undefined);
  const paramsRef = useRef(parameters);
  paramsRef.current = parameters;

  useEffect(() => {
    if (!playing) { last.current = undefined; return; }
    const tick = (now: number) => {
      if (last.current !== undefined) {
        const realDt = Math.min(.3, (now - last.current) / 1000);
        setState(current => advancePlumbing(current, paramsRef.current, realDt * speed));
        setFlowTime(t => t + realDt * speed);
      }
      last.current = now;
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => { if (frame.current) cancelAnimationFrame(frame.current); };
  }, [playing, speed]);

  const glow = (id: string) => focus === id ? 'cell-highlight' : '';
  const hotspot = (id: string) => ({ role: 'button' as const, tabIndex: 0, 'aria-label': `Inspect ${id}`, onClick: () => onInspect(id), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onInspect(id); } } });
  const callout = (id: string, x: number, y: number, dx: number, dy: number, text: string, align?: 'start' | 'end') => <Callout id={id} x={x} y={y} dx={dx} dy={dy} text={text} focus={focus} onInspect={onInspect} labels={labels} align={align}/>;
  const tankLevel = state.tank / TANK_CAPACITY;
  const bowlLevel = Math.min(1, state.bowl / 2.2);
  const flapperOpen = state.phase === 'flush' || state.phase === 'siphon';
  const handlePulled = flapperOpen && state.elapsed < .6;

  return <div>
    <svg className="sim-scene" viewBox="0 0 560 440" role="img" aria-label="A cutaway gravity-fed toilet tank and bowl">
      <title>Toilet flush sequence</title>
      <desc>A porcelain tank with a float and flapper sits above a bowl and trapway. Traveling arrows show pressurized supply water rising into the tank during refill, tank water dropping through the open flapper during a flush, and the siphon drawing bowl water up and over the trapway hump before it drains.</desc>
      <defs>
        <style>{'@keyframes drip{0%{transform:translateY(0);opacity:1}100%{transform:translateY(24px);opacity:0}}'}</style>
        <clipPath id="t-tank"><rect x="148" y="48" width="140" height="160" rx="8"/></clipPath>
        <clipPath id="t-bowl"><ellipse cx="218" cy="296" rx="98" ry="21"/></clipPath>
        <linearGradient id="t-porcelain" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff"/><stop offset=".55" stopColor="#f1f5ee"/><stop offset="1" stopColor="#d7e0d6"/></linearGradient>
        <linearGradient id="t-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bfe4e0"/><stop offset="1" stopColor="#6fafac"/></linearGradient>
        <linearGradient id="t-chrome" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f3f4ef"/><stop offset=".5" stopColor="#aebdb3"/><stop offset="1" stopColor="#7c8e85"/></linearGradient>
        <linearGradient id="t-pipe" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8facb8"/><stop offset="1" stopColor="#56717d"/></linearGradient>
        <filter id="t-depth" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="9" stdDeviation="8" floodOpacity=".16"/></filter>
      </defs>

      {groundShadow(230, 418, 190)}

      <g className={glow('supply')} {...hotspot('supply')} style={{ cursor: 'pointer' }}>
        <path d="M60 420V270Q60 254 76 254H140" fill="none" stroke="url(#t-pipe)" strokeWidth="9" strokeLinecap="round"/>
        <circle cx="82" cy="254" r="9" fill="url(#t-chrome)" stroke="#5c6f67" strokeWidth="1.5"/>
      </g>
      {callout('supply', 82, 254, -26, -120, 'Water supply', 'start')}
      <FlowArrows path={PIPE_SUPPLY_TO_TANK} color="#2f7e95" elapsed={flowTime} active={flows && state.fillValveOpen} count={3} pxPerSec={90}/>

      <g filter="url(#t-depth)">
        <rect x="148" y="48" width="140" height="160" rx="8" fill="url(#t-porcelain)" stroke="#9fae9c" strokeWidth="1.5"/>
        <rect x="148" y={208 - 160 * tankLevel} width="140" height={160 * tankLevel} fill="url(#t-water)" clipPath="url(#t-tank)" opacity=".92"/>
        <path d="M156 56H280" stroke="#fff" strokeWidth="3" opacity=".7"/>
      </g>

      <g className={glow('fill-valve')} {...hotspot('fill-valve')} style={{ cursor: 'pointer' }} transform="translate(160,58)">
        <line x1="0" y1={140 - 128 * tankLevel} x2="44" y2={140 - 128 * tankLevel} stroke="#8d9a8a" strokeWidth="2.5"/>
        <circle cx="44" cy={140 - 128 * tankLevel} r="8" fill={state.fillValveOpen ? '#4e8ca0' : '#d6dfd2'} stroke="#5c6f67"/>
        <rect x="-3" y="-2" width="12" height="38" rx="3" fill="url(#t-chrome)"/>
      </g>
      {callout('fill-valve', 204, 76, 54, -24, 'Float & fill valve')}

      <g className={glow('flapper')} {...hotspot('flapper')} style={{ cursor: 'pointer' }} transform={`translate(142,96) rotate(${handlePulled ? 28 : 0})`}>
        <rect x="-18" y="-4" width="18" height="8" rx="3" fill="url(#t-chrome)"/>
        <circle r="7" fill="url(#t-chrome)" stroke="#5c6f67"/>
      </g>

      <g className={glow('flapper')} {...hotspot('flapper')} style={{ cursor: 'pointer' }} transform="translate(218,208)">
        <ellipse rx="28" ry="9" fill="#5e8c86" opacity={flapperOpen ? .22 : 1} stroke="#3f6a63"/>
        <path d={flapperOpen ? 'M-22 0Q0 -24 22 -4' : 'M-22 0Q0 5 22 0'} fill="none" stroke="#3f6a63" strokeWidth="3.5" style={{ transition: 'd .3s ease' }}/>
        <path d="M-6 -70V-8" stroke="#aab6a4" strokeWidth="2" strokeDasharray="2 3" opacity=".7"/>
      </g>
      {callout('flapper', 244, 208, 40, 8, 'Flapper')}
      <FlowArrows path={PIPE_FLAPPER_TO_BOWL} color="#2f7e95" elapsed={flowTime} active={flows && flapperOpen} count={2} pxPerSec={180} size={6}/>
      {parameters.leakingFlapper && !flapperOpen && [0, 1].map(i => <circle key={i} cx={218 + i * 6} cy="216" r="2.6" fill="#4e8ca0" style={{ animation: `drip ${1.4 - i * .3}s linear infinite`, animationDelay: `${i * .5}s` }}/>)}

      <g filter="url(#t-depth)">
        <path d="M100 296Q100 208 218 208Q336 208 336 296" fill="url(#t-porcelain)" stroke="#9fae9c" strokeWidth="1.5"/>
        <ellipse cx="218" cy="296" rx="98" ry="21" fill="#eef1e9" stroke="#9fae9c" strokeWidth="1.5"/>
        <ellipse cx="218" cy={318 - 21 * bowlLevel} rx={98 - 4 * (1 - bowlLevel)} ry={21 * bowlLevel + 2} fill="url(#t-water)" clipPath="url(#t-bowl)" opacity=".92"/>
      </g>
      {callout('bowl', 150, 296, -70, 36, 'Bowl')}

      <g className={glow('siphon')} {...hotspot('siphon')} style={{ cursor: 'pointer' }}>
        <path d="M268 310Q320 322 320 278Q320 234 282 236" fill="none" stroke="#9fae9c" strokeWidth="11"/>
        <path d="M268 310Q320 322 320 278Q320 234 282 236" fill="none" stroke={state.phase === 'siphon' ? '#3f8f9e' : '#cfe3de'} strokeWidth="5.5"/>
      </g>
      {callout('siphon', 320, 278, 46, -26, 'Siphonic trapway')}
      <FlowArrows path={PIPE_SIPHON} color="#f4fbfb" elapsed={flowTime} active={flows && state.phase === 'siphon'} count={2} pxPerSec={140} size={6}/>

      <g className={glow('trap')} {...hotspot('trap')} style={{ cursor: 'pointer' }} transform="translate(172,322)">
        <path d="M0 0Q0 44 44 44Q88 44 88 12" fill="none" stroke="#9fae9c" strokeWidth="11"/>
        <path d="M0 0Q0 44 44 44Q88 44 88 12" fill="none" stroke="#a4d5d3" strokeWidth="5.5"/>
      </g>
      {callout('trap', 216, 366, -40, 40, 'Water seal (trap)')}

      <text x="20" y="32" fontSize="15" fontWeight="650" fill="#2d4134">{phaseLabel[state.phase]}</text>
    </svg>

    <div className="sim-controls">
      <label className="control-field"><span>Supply pressure</span><input type="range" min={0} max={100} value={parameters.pressure} onChange={e => setParameters(p => ({ ...p, pressure: Number(e.target.value) }))}/><output>{parameters.pressure} kPa</output></label>
      <label className="toggle-control"><input type="checkbox" checked={parameters.leakingFlapper} onChange={e => setParameters(p => ({ ...p, leakingFlapper: e.target.checked }))}/>Leaking flapper</label>
      <button type="button" disabled={state.phase !== 'ready'} onClick={() => setState(startFlush)}>Flush</button>
    </div>
    <div className="metric-strip">
      <div className="metric"><span>Tank</span><strong>{Math.round(tankLevel * 100)}%</strong></div>
      <div className="metric"><span>Bowl</span><strong>{state.bowl.toFixed(2)} L</strong></div>
      <div className="metric"><span>Phase</span><strong>{phaseLabel[state.phase]}</strong></div>
      <div className="metric"><span>Water seal</span><strong>{BOWL_SEAL.toFixed(2)} L target</strong></div>
    </div>
    <p className="sim-note">Lumped tank and bowl volumes with a head-dependent discharge; the siphon and trapway are shown as conceptual states, not a fluid-dynamics simulation. Arrows show water direction: supply into the tank, flapper into the bowl, and the siphon drawing the bowl upward.</p>
  </div>;
}
