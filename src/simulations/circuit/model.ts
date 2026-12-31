export type CircuitFault = 'none' | 'open-filament';

export interface CircuitParameters {
  voltage: number;
  switchClosed: boolean;
  fault: CircuitFault;
}

export interface CircuitState {
  elapsed: number;
}

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, Number.isFinite(value) ? value : low));

/** Illustrative resistive-load model, not a real tungsten filament.
 * Assumptions: fixed 144 ohm filament (≈100 W at 120 V), ideal sinusoidal
 * household AC, zero-resistance wiring and switch contacts.
 */
export const FILAMENT_RESISTANCE = 144;
export const SUPPLY_FREQUENCY = 60;
const ILLUSTRATIVE_HZ = 0.45;

export const initialCircuitState = (): CircuitState => ({ elapsed: 0 });

export function circuitClosed(parameters: CircuitParameters): boolean {
  return parameters.switchClosed && parameters.fault !== 'open-filament';
}

export function circuitMetrics(parameters: CircuitParameters) {
  const voltage = clamp(parameters.voltage, 0, 260);
  const closed = circuitClosed(parameters);
  const current = closed ? voltage / FILAMENT_RESISTANCE : 0;
  const power = closed ? (voltage * voltage) / FILAMENT_RESISTANCE : 0;
  return { voltage, current, power, closed };
}

export function advanceCircuit(state: CircuitState, seconds: number): CircuitState {
  return { elapsed: state.elapsed + clamp(seconds, 0, 30) };
}

/** Instantaneous supply values at a slowed, illustrative frequency so the
 * reversing current is visible; it is not the real 60 Hz waveform. */
export function instantaneousCircuit(parameters: CircuitParameters, elapsed: number) {
  const { voltage, closed } = circuitMetrics(parameters);
  const omega = 2 * Math.PI * ILLUSTRATIVE_HZ;
  const peak = voltage * Math.SQRT2;
  const v = closed ? peak * Math.sin(omega * elapsed) : 0;
  const i = closed ? v / FILAMENT_RESISTANCE : 0;
  const p = v * i;
  const drift = closed ? -Math.cos(omega * elapsed) / omega : 0;
  return { v, i, p, drift };
}
