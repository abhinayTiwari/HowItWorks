import { describe, expect, it } from 'vitest';
import { advancePlumbing, BOWL_SEAL, initialPlumbingState, startFlush, supplyFlow } from '../src/simulations/plumbing/model';

describe('gravity toilet teaching model', () => {
  it('flushes, refills, and closes the valve at a restored water seal', () => {
    let state = startFlush(initialPlumbingState());
    const phases = new Set([state.phase]);
    for (let i = 0; i < 1600; i += 1) {
      state = advancePlumbing(state, { pressure: 50, leakingFlapper: false }, 0.05);
      phases.add(state.phase);
      expect(state.tank).toBeGreaterThanOrEqual(0);
      expect(state.tank).toBeLessThanOrEqual(6);
    }
    expect([...phases]).toEqual(['flush', 'siphon', 'refill', 'ready']);
    expect(state.fillValveOpen).toBe(false);
    expect(state.bowl).toBeCloseTo(BOWL_SEAL);
    expect(state.waste).toBeGreaterThan(4);
  });
  it('preserves a closed, full tank without supply flow', () => {
    const state = initialPlumbingState();
    const next = advancePlumbing(state, { pressure: 0, leakingFlapper: false }, 0.1);
    expect(next.tank).toBe(state.tank);
    expect(next.bowl).toBe(state.bowl);
    expect(next.fillValveOpen).toBe(false);
  });
  it('lower supply pressure slows refill, while a leaking flapper drains stored water', () => {
    expect(supplyFlow(25)).toBeLessThan(supplyFlow(50));
    expect(supplyFlow(0)).toBe(0);
    let state = initialPlumbingState();
    for (let i = 0; i < 100; i += 1) state = advancePlumbing(state, { pressure: 0, leakingFlapper: true }, 0.1);
    expect(state.tank).toBeLessThan(5.5);
    expect(state.fillValveOpen).toBe(true);
    expect(state.bowl).toBe(BOWL_SEAL);
  });
});
