export type CellType = 'grass' | 'flower' | 'path' | 'mowed' | 'fuel' | 'slope' | 'root' | 'stone';

export type Direction = 'up' | 'down' | 'left' | 'right';

export interface Cell {
  type: CellType;
  grassHeight: number;
  mowedRow: number | null;
  mowedCol: number | null;
}

export interface Mower {
  x: number;
  y: number;
  direction: Direction;
}

export interface PathPoint {
  x: number;
  y: number;
  direction: Direction;
}

export interface GameState {
  grid: Cell[][];
  mower: Mower;
  startTime: number;
  elapsedTime: number;
  completed: boolean;
  outOfFuel: boolean;
  totalGrassCells: number;
  mowedCells: number;
  path: PathPoint[];
  fuel: number;
  maxFuel: number;
}

export interface ScoreResult {
  time: number;
  completion: number;
  neatness: number;
  total: number;
  grade: string;
}
