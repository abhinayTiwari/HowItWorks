export type RefrigeratorFault = 'none' | 'seal' | 'airflow' | 'compressor';

export interface RefrigerationParameters {
  roomTemperature: number;
  setpoint: number;
  doorOpen: boolean;
  fault: RefrigeratorFault;
}

export interface RefrigerationState {
  temperature: number;
  compressorOn: boolean;
  elapsed: number;
}

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, Number.isFinite(value) ? value : low));

export const initialRefrigerationState = (): RefrigerationState => ({ temperature: 7, compressorOn: true, elapsed: 0 });

/** Educational lumped thermal model, not an appliance or refrigerant property model.
 * Assumptions: 12 kJ/K effective contents, 1.2 W/K enclosure conductance,
 * 80 W compressor input, COP 1.8 at a 20 K lift. Door adds air exchange.
 * Condenser rejection always satisfies Q_out = Q_cold + electric power.
 */
export function refrigerationMetrics(state: RefrigerationState, parameters: RefrigerationParameters) {
  const room = clamp(parameters.roomTemperature, 16, 38);
  const temperature = clamp(state.temperature, -10, 45);
  const conductance = 1.2 + (parameters.doorOpen ? 13 : 0) + (parameters.fault === 'seal' ? 3.5 : 0);
  const heatLeak = Math.max(0, conductance * (room - temperature));
  const lift = Math.max(5, room - temperature);
  const coefficientOfPerformance = clamp(1.8 * 20 / lift, 0.7, 3) * (parameters.fault === 'airflow' ? 0.48 : 1);
  const running = state.compressorOn && parameters.fault !== 'compressor';
  const power = running ? 80 : 0;
  const cooling = power * coefficientOfPerformance;
  return { heatLeak, power, cooling, heatRejected: cooling + power, coefficientOfPerformance, running };
}

export function advanceRefrigeration(state: RefrigerationState, parameters: RefrigerationParameters, seconds: number): RefrigerationState {
  const dt = clamp(seconds, 0, 30);
  const setpoint = clamp(parameters.setpoint, 2, 8);
  let compressorOn = state.compressorOn;
  if (state.temperature > setpoint + 0.7) compressorOn = true;
  if (state.temperature < setpoint - 0.7) compressorOn = false;
  const metrics = refrigerationMetrics({ ...state, compressorOn }, parameters);
  const temperature = clamp(state.temperature + (metrics.heatLeak - metrics.cooling) * dt / 12000, -10, 45);
  return { temperature, compressorOn, elapsed: state.elapsed + dt };
}
