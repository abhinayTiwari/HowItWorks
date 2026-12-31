export type FlushPhase = 'ready' | 'flush' | 'siphon' | 'refill';
export interface PlumbingState {
  phase: FlushPhase;
  tank: number;
  bowl: number;
  elapsed: number;
  fillValveOpen: boolean;
  waste: number;
}
export interface PlumbingParameters { pressure: number; leakingFlapper: boolean }
export const TANK_CAPACITY = 6;
export const BOWL_SEAL = 1.25;
export const initialPlumbingState = (): PlumbingState => ({ phase: 'ready', tank: TANK_CAPACITY, bowl: BOWL_SEAL, elapsed: 0, fillValveOpen: false, waste: 0 });
export function startFlush(state: PlumbingState): PlumbingState {
  return state.phase === 'ready' && state.tank > 1 ? { ...state, phase: 'flush', elapsed: 0 } : state;
}
// A lumped-volume teaching model. Pressure affects supply refill, while tank head
// drives the gravity flush. Thresholds stand in for trapway priming and air entry.
export function supplyFlow(pressure: number): number {
  return 0.34 * Math.sqrt(Math.max(0, Math.min(100, pressure)) / 50);
}
export function advancePlumbing(state: PlumbingState, parameters: PlumbingParameters, seconds: number): PlumbingState {
  if (!Number.isFinite(seconds) || seconds <= 0) return state;
  const next = { ...state };
  const dt = Math.min(seconds, 0.1);
  const pressure = Number.isFinite(parameters.pressure) ? parameters.pressure : 0;
  const flushing = next.phase === 'flush' || next.phase === 'siphon';
  const discharge = flushing ? Math.min(next.tank, 2.6 * Math.sqrt(Math.max(0, next.tank) / TANK_CAPACITY) * dt) : Math.min(next.tank, parameters.leakingFlapper ? 0.065 * dt : 0);
  next.tank -= discharge;
  next.bowl += discharge;
  next.elapsed += dt;
  if (next.tank < TANK_CAPACITY - 0.35) next.fillValveOpen = true;
  if (next.phase === 'flush' && next.bowl >= 2.1) next.phase = 'siphon';
  if (next.phase === 'siphon') {
    const removed = Math.min(Math.max(0, next.bowl - 0.35), 2.8 * dt);
    next.bowl -= removed;
    next.waste += removed;
    if (next.tank < 0.13 && next.bowl < 0.46) { next.phase = 'refill'; next.elapsed = 0; }
  }
  if (next.fillValveOpen) {
    const supplied = supplyFlow(pressure) * dt;
    next.tank = Math.min(TANK_CAPACITY, next.tank + supplied * 0.82);
    next.bowl += supplied * 0.18;
    if (next.tank >= TANK_CAPACITY) { next.fillValveOpen = false; if (next.phase === 'refill') next.phase = 'ready'; }
  }
  if (next.phase === 'ready' || next.phase === 'refill') {
    const overflow = Math.max(0, next.bowl - BOWL_SEAL);
    next.waste += overflow;
    next.bowl = Math.min(next.bowl, BOWL_SEAL);
  }
  next.tank = Math.max(0, Math.min(TANK_CAPACITY, next.tank));
  next.bowl = Math.max(0.35, Math.min(4, next.bowl));
  return next;
}
export function plumbingStage(stage: number): PlumbingState {
  const ready = initialPlumbingState();
  if (stage === 1) return { ...ready, phase: 'flush', tank: 5.4, bowl: 1.8, fillValveOpen: true };
  if (stage === 2) return { ...ready, phase: 'siphon', tank: 2.5, bowl: 1.7, fillValveOpen: true };
  if (stage === 3) return { ...ready, phase: 'refill', tank: 1.2, bowl: 0.45, fillValveOpen: true };
  return ready;
}
