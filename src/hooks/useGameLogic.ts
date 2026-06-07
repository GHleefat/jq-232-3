import { useState, useEffect, useCallback, useRef } from 'react';
import type { GameState, Direction } from '../types/game';
import {
  createInitialState,
  canMoveTo,
  getDirectionDelta,
  calculateScore,
  formatTime,
  FUEL_PER_MOVE,
  FUEL_REFILL,
} from '../utils/gameUtils';
import type { ScoreResult } from '../types/game';

export function useGameLogic() {
  const [gameState, setGameState] = useState<GameState>(() => createInitialState());
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!gameState.completed && !gameState.outOfFuel) {
      timerRef.current = window.setInterval(() => {
        setGameState((prev) => ({
          ...prev,
          elapsedTime: Date.now() - prev.startTime,
        }));
      }, 100);
    }
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [gameState.completed, gameState.outOfFuel]);

  const moveMower = useCallback((direction: Direction) => {
    setGameState((prev) => {
      if (prev.completed || prev.outOfFuel) return prev;

      const { dx, dy } = getDirectionDelta(direction);
      const newX = prev.mower.x + dx;
      const newY = prev.mower.y + dy;

      if (!canMoveTo(prev.grid, newX, newY)) {
        return {
          ...prev,
          mower: { ...prev.mower, direction },
        };
      }

      const newFuel = prev.fuel - FUEL_PER_MOVE;
      const newGrid = prev.grid.map((row) => row.map((cell) => ({ ...cell })));
      let newMowedCells = prev.mowedCells;
      let currentFuel = newFuel;

      const targetCell = newGrid[newY][newX];
      if (targetCell.type === 'grass') {
        newGrid[newY][newX] = {
          ...targetCell,
          type: 'mowed',
          grassHeight: 0,
          mowedRow: newY,
          mowedCol: newX,
        };
        newMowedCells++;
      } else if (targetCell.type === 'fuel') {
        currentFuel = Math.min(prev.maxFuel, newFuel + FUEL_REFILL);
        newGrid[newY][newX] = {
          ...targetCell,
          type: 'mowed',
          grassHeight: 0,
          mowedRow: newY,
          mowedCol: newX,
        };
        newMowedCells++;
      }

      const newPath = [...prev.path, { x: newX, y: newY, direction }];
      const isCompleted = newMowedCells >= prev.totalGrassCells;
      const isOutOfFuel = !isCompleted && currentFuel <= 0;

      return {
        ...prev,
        grid: newGrid,
        mower: { x: newX, y: newY, direction },
        mowedCells: newMowedCells,
        path: newPath,
        completed: isCompleted,
        outOfFuel: isOutOfFuel,
        fuel: Math.max(0, currentFuel),
        elapsedTime: (isCompleted || isOutOfFuel) ? Date.now() - prev.startTime : prev.elapsedTime,
      };
    });
  }, []);

  const resetGame = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    setGameState(createInitialState());
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          moveMower('up');
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          moveMower('down');
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          moveMower('left');
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          moveMower('right');
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [moveMower]);

  const score: ScoreResult | null = gameState.completed ? calculateScore(gameState) : null;

  return {
    gameState,
    score,
    moveMower,
    resetGame,
    formattedTime: formatTime(gameState.elapsedTime),
    completionPercent: Math.round((gameState.mowedCells / gameState.totalGrassCells) * 100),
    fuelPercent: Math.round((gameState.fuel / gameState.maxFuel) * 100),
  };
}
