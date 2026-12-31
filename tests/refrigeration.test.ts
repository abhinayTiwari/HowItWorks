import { describe, expect, it } from 'vitest';
import { advanceRefrigeration, initialRefrigerationState, refrigerationMetrics, type RefrigerationParameters } from '../src/simulations/refrigeration/model';

const parameters: RefrigerationParameters = { roomTemperature: 24, setpoint: 4, doorOpen: false, fault: 'none' };

describe('refrigeration energy model', () => {
  it('conserves energy through the refrigerant circuit', () => {
    const metrics = refrigerationMetrics(initialRefrigerationState(), parameters);
    expect(metrics.heatRejected).toBeCloseTo(metrics.cooling + metrics.power);
    expect(metrics.cooling).toBeGreaterThan(metrics.power);
  });
  it('cools a closed cabinet and warms it with a failed compressor', () => {
    const state = initialRefrigerationState();
    expect(advanceRefrigeration(state, parameters, 10).temperature).toBeLessThan(state.temperature);
    expect(advanceRefrigeration(state, { ...parameters, fault: 'compressor' }, 10).temperature).toBeGreaterThan(state.temperature);
  });
  it('responds to an open door and blocked condenser airflow', () => {
    const state = initialRefrigerationState();
    const healthy = refrigerationMetrics(state, parameters);
    expect(refrigerationMetrics(state, { ...parameters, doorOpen: true }).heatLeak).toBeGreaterThan(healthy.heatLeak);
    expect(refrigerationMetrics(state, { ...parameters, fault: 'airflow' }).cooling).toBeLessThan(healthy.cooling);
  });
  it('leaves temperature unchanged at zero elapsed time', () => {
    const state = initialRefrigerationState();
    expect(advanceRefrigeration(state, parameters, 0).temperature).toBe(state.temperature);
  });
});
