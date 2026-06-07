import type {
  Cell,
  GameState,
  Mower,
  PathPoint,
  ScoreResult,
  Direction,
} from "../types/game";

export const GRID_ROWS = 16;
export const GRID_COLS = 20;
export const CELL_SIZE = 36;
export const MAX_FUEL = 100;
export const FUEL_PER_MOVE = 1;
export const FUEL_REFILL = 80;

export function createInitialGrid(): {
  grid: Cell[][];
  totalGrassCells: number;
  startX: number;
  startY: number;
} {
  const grid: Cell[][] = [];
  let totalGrassCells = 0;

  for (let y = 0; y < GRID_ROWS; y++) {
    const row: Cell[] = [];
    for (let x = 0; x < GRID_COLS; x++) {
      row.push({
        type: "grass",
        grassHeight: 2 + Math.floor(Math.random() * 2),
        mowedRow: null,
        mowedCol: null,
      });
      totalGrassCells++;
    }
    grid.push(row);
  }

  const flowerPatterns = [
    { x: 3, y: 2, w: 3, h: 2 },
    { x: 14, y: 3, w: 3, h: 2 },
    { x: 8, y: 11, w: 4, h: 2 },
    { x: 2, y: 8, w: 2, h: 2 },
  ];

  flowerPatterns.forEach(({ x, y, w, h }) => {
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx >= 0 && nx < GRID_COLS && ny >= 0 && ny < GRID_ROWS) {
          if (grid[ny][nx].type === "grass") {
            grid[ny][nx].type = "flower";
            totalGrassCells--;
          }
        }
      }
    }
  });

  for (let x = 0; x < GRID_COLS; x++) {
    const y = 6;
    if (x < 6 || x > 11) {
      if (grid[y][x].type === "grass") {
        grid[y][x].type = "path";
        totalGrassCells--;
      }
    }
  }

  for (let y = 0; y < GRID_ROWS; y++) {
    const x = 10;
    if (y < 3 || y > 8) {
      if (grid[y][x].type === "grass") {
        grid[y][x].type = "path";
        totalGrassCells--;
      }
    }
  }

  const obstacles = [
    { type: "slope" as const, x: 5, y: 10, w: 2, h: 1 },
    { type: "slope" as const, x: 12, y: 12, w: 1, h: 2 },
    { type: "root" as const, x: 7, y: 4, w: 1, h: 1 },
    { type: "root" as const, x: 15, y: 9, w: 1, h: 1 },
    { type: "root" as const, x: 4, y: 13, w: 1, h: 1 },
    { type: "stone" as const, x: 11, y: 1, w: 2, h: 1 },
    { type: "stone" as const, x: 1, y: 5, w: 1, h: 2 },
    { type: "stone" as const, x: 17, y: 14, w: 2, h: 1 },
  ];

  obstacles.forEach(({ type, x, y, w, h }) => {
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx >= 0 && nx < GRID_COLS && ny >= 0 && ny < GRID_ROWS) {
          if (grid[ny][nx].type === "grass") {
            grid[ny][nx].type = type;
            totalGrassCells--;
          }
        }
      }
    }
  });

  const fuelPositions = [
    { x: 9, y: 2 },
    { x: 2, y: 11 },
    { x: 16, y: 6 },
    { x: 11, y: 14 },
    { x: 5, y: 5 },
    { x: 17, y: 10 },
    { x: 0, y: 3 },
    { x: 13, y: 0 },
  ];

  fuelPositions.forEach(({ x, y }) => {
    if (x >= 0 && x < GRID_COLS && y >= 0 && y < GRID_ROWS) {
      if (grid[y][x].type === "grass") {
        grid[y][x].type = "fuel";
      }
    }
  });

  let startX = 0;
  let startY = 0;
  outer: for (let y = 0; y < GRID_ROWS; y++) {
    for (let x = 0; x < GRID_COLS; x++) {
      if (grid[y][x].type === "grass") {
        startX = x;
        startY = y;
        break outer;
      }
    }
  }

  return { grid, totalGrassCells, startX, startY };
}

export function createInitialState(): GameState {
  const { grid, totalGrassCells, startX, startY } = createInitialGrid();
  const mower: Mower = {
    x: startX,
    y: startY,
    direction: "right",
  };

  const path: PathPoint[] = [{ x: startX, y: startY, direction: "right" }];

  const initialGrid = grid.map((row) => row.map((cell) => ({ ...cell })));
  if (initialGrid[startY][startX].type === "grass") {
    initialGrid[startY][startX].type = "mowed";
    initialGrid[startY][startX].grassHeight = 0;
    initialGrid[startY][startX].mowedRow = startY;
    initialGrid[startY][startX].mowedCol = startX;
  }

  return {
    grid: initialGrid,
    mower,
    startTime: Date.now(),
    elapsedTime: 0,
    completed: false,
    outOfFuel: false,
    totalGrassCells,
    mowedCells: 1,
    path,
    fuel: MAX_FUEL,
    maxFuel: MAX_FUEL,
  };
}

export function canMoveTo(grid: Cell[][], x: number, y: number): boolean {
  if (x < 0 || x >= GRID_COLS || y < 0 || y >= GRID_ROWS) return false;
  const cell = grid[y][x];
  return (
    cell.type !== "flower" &&
    cell.type !== "path" &&
    cell.type !== "slope" &&
    cell.type !== "root" &&
    cell.type !== "stone"
  );
}

export function getDirectionDelta(direction: Direction): {
  dx: number;
  dy: number;
} {
  switch (direction) {
    case "up":
      return { dx: 0, dy: -1 };
    case "down":
      return { dx: 0, dy: 1 };
    case "left":
      return { dx: -1, dy: 0 };
    case "right":
      return { dx: 1, dy: 0 };
  }
}

export function calculateNeatness(path: PathPoint[]): number {
  if (path.length < 2) return 100;

  let straightSegments = 0;
  const totalSegments = path.length - 1;

  for (let i = 1; i < path.length; i++) {
    if (path[i].direction === path[i - 1].direction) {
      straightSegments++;
    }
  }

  return Math.round((straightSegments / totalSegments) * 100);
}

export function calculateScore(state: GameState): ScoreResult {
  const completion = Math.round(
    (state.mowedCells / state.totalGrassCells) * 100,
  );
  const neatness = calculateNeatness(state.path);
  const time = Math.round(state.elapsedTime / 1000);

  const timeScore = Math.max(0, 100 - Math.floor(time / 3));
  const total = Math.round(
    completion * 0.4 + neatness * 0.35 + timeScore * 0.25,
  );

  let grade = "D";
  if (total >= 90) grade = "S";
  else if (total >= 80) grade = "A";
  else if (total >= 70) grade = "B";
  else if (total >= 60) grade = "C";

  return { time, completion, neatness, total, grade };
}

export function formatTime(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
}
