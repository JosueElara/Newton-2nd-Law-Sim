export interface SimulationState {
  mass: number;      // kg
  force: number;     // N
  friction: number;  // N
}

export interface SimulationResult {
  acceleration: number; // m/s^2
  netForce: number;     // N
}

export enum SimulationStatus {
  IDLE = 'IDLE',
  RUNNING = 'RUNNING',
}