import { describe, expect, it } from 'vitest';
import { circuitClosed, circuitMetrics, FILAMENT_RESISTANCE, instantaneousCircuit } from '../src/simulations/circuit/model';

const base = { voltage: 120, switchClosed: true, fault: 'none' as const };

describe('household AC circuit model', () => {
  it('follows Ohm’s law for the fixed resistive load', () => {
    const metrics = circuitMetrics(base);
    expect(metrics.current).toBeCloseTo(120 / FILAMENT_RESISTANCE);
    expect(metrics.power).toBeCloseTo((120 * 120) / FILAMENT_RESISTANCE);
  });
  it('quadruples power when voltage doubles at fixed resistance', () => {
    const doubled = circuitMetrics({ ...base, voltage: 240 });
    const original = circuitMetrics(base);
    expect(doubled.power / original.power).toBeCloseTo(4);
    expect(doubled.current / original.current).toBeCloseTo(2);
  });
  it('stops current when the switch is open or the filament is broken', () => {
    expect(circuitClosed({ ...base, switchClosed: false })).toBe(false);
    expect(circuitClosed({ ...base, fault: 'open-filament' })).toBe(false);
    expect(circuitMetrics({ ...base, switchClosed: false }).current).toBe(0);
    expect(circuitMetrics({ ...base, fault: 'open-filament' }).power).toBe(0);
  });
  it('keeps instantaneous power nonnegative for a purely resistive load', () => {
    for (let t = 0; t < 5; t += 0.1) {
      const { p } = instantaneousCircuit(base, t);
      expect(p).toBeGreaterThanOrEqual(-1e-9);
    }
  });
  it('produces zero instantaneous values on an open circuit', () => {
    const { v, i, p } = instantaneousCircuit({ ...base, switchClosed: false }, 1.3);
    expect(v).toBe(0); expect(i).toBe(0); expect(p).toBe(0);
  });
});
