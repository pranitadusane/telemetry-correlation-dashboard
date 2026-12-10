export interface TelemetryPoint {
  timeMs: number;
  physicalForceKn: number;
  simulatedForceKn: number;
  variancePercent: number;
}
