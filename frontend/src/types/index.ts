export type Direction = 'NORTH' | 'EAST' | 'SOUTH' | 'WEST';

export interface Robot {
  id: number;
  x: number;
  y: number;
  facing: Direction;
  createdAt: string;
  updatedAt: string;
}

export interface RobotReport {
  x: number;
  y: number;
  facing: Direction;
  report: string;
}

export interface RobotHistory {
  id: number;
  robotId: number;
  x: number;
  y: number;
  facing: Direction;
  command: string;
  timestamp: string;
}
