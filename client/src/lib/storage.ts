import { Difficulty } from '@/types/minesweeper';

interface BestTimes {
  easy: number | null;
  medium: number | null;
  hard: number | null;
}

interface GameStats {
  gamesPlayed: number;
  gamesWon: number;
  totalTime: number;
  totalWinTime: number;
}

interface AllStats {
  easy: GameStats;
  medium: GameStats;
  hard: GameStats;
  custom: GameStats;
}

const BEST_TIMES_KEY = 'minesweeper-best-times';
const GAME_STATS_KEY = 'minesweeper-game-stats';

export function getBestTimes(): BestTimes {
  try {
    const stored = localStorage.getItem(BEST_TIMES_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Error reading best times from localStorage:', error);
  }
  
  return {
    easy: null,
    medium: null,
    hard: null
  };
}

export function setBestTime(difficulty: Exclude<Difficulty, 'custom'>, time: number): boolean {
  try {
    const bestTimes = getBestTimes();
    const currentBest = bestTimes[difficulty];
    
    if (currentBest === null || time < currentBest) {
      bestTimes[difficulty] = time;
      localStorage.setItem(BEST_TIMES_KEY, JSON.stringify(bestTimes));
      return true; // New record!
    }
    return false;
  } catch (error) {
    console.error('Error saving best time to localStorage:', error);
    return false;
  }
}

export function getGameStats(): AllStats {
  try {
    const stored = localStorage.getItem(GAME_STATS_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Error reading game stats from localStorage:', error);
  }

  const defaultStats: GameStats = {
    gamesPlayed: 0,
    gamesWon: 0,
    totalTime: 0,
    totalWinTime: 0
  };

  return {
    easy: { ...defaultStats },
    medium: { ...defaultStats },
    hard: { ...defaultStats },
    custom: { ...defaultStats }
  };
}

export function updateGameStats(difficulty: Difficulty, won: boolean, time: number): void {
  try {
    const stats = getGameStats();
    const difficultyStats = stats[difficulty];
    
    difficultyStats.gamesPlayed++;
    if (won) {
      difficultyStats.gamesWon++;
      difficultyStats.totalWinTime += time;
    }
    difficultyStats.totalTime += time;
    
    localStorage.setItem(GAME_STATS_KEY, JSON.stringify(stats));
  } catch (error) {
    console.error('Error updating game stats:', error);
  }
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}