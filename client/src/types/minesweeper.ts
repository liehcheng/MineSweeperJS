export type GameStatus = 'ready' | 'playing' | 'won' | 'lost';

export type Difficulty = 'easy' | 'medium' | 'hard' | 'custom';

export interface GameSettings {
  width: number;
  height: number;
  mines: number;
}

export interface Cell {
  row: number;
  col: number;
  isMine: boolean;
  isRevealed: boolean;
  isFlagged: boolean;
  neighborMines: number;
}

export interface GameState {
  grid: Cell[][];
  settings: GameSettings;
  status: GameStatus;
  timer: number;
  firstClick: boolean;
  flaggedCount: number;
  revealedCount: number;
  isNewRecord?: boolean;
}

export const DIFFICULTY_PRESETS: Record<Exclude<Difficulty, 'custom'>, GameSettings> = {
  easy: { width: 9, height: 9, mines: 10 },
  medium: { width: 16, height: 16, mines: 40 },
  hard: { width: 30, height: 16, mines: 99 }
};
