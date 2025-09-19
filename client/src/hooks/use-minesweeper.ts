import { useState, useEffect, useCallback } from 'react';
import { GameState, GameStatus, GameSettings, Cell, DIFFICULTY_PRESETS, Difficulty } from '@/types/minesweeper';
import { setBestTime, updateGameStats, getBestTimes } from '@/lib/storage';
import { playExplosion, playVictory, playReveal } from '@/lib/sounds';

export function useMinesweeper() {
  const [gameState, setGameState] = useState<GameState>({
    grid: [],
    settings: DIFFICULTY_PRESETS.easy,
    status: 'ready',
    timer: 0,
    firstClick: true,
    flaggedCount: 0,
    revealedCount: 0
  });

  const [timerInterval, setTimerInterval] = useState<NodeJS.Timeout | null>(null);
  const [currentDifficulty, setCurrentDifficulty] = useState<Difficulty>('easy');

  // Initialize empty grid
  const createEmptyGrid = useCallback((width: number, height: number): Cell[][] => {
    return Array(height).fill(null).map((_, row) =>
      Array(width).fill(null).map((_, col) => ({
        row,
        col,
        isMine: false,
        isRevealed: false,
        isFlagged: false,
        neighborMines: 0
      }))
    );
  }, []);

  // Place mines randomly avoiding first click position
  const placeMines = useCallback((grid: Cell[][], mines: number, firstClickRow: number, firstClickCol: number): Cell[][] => {
    const newGrid = grid.map(row => row.map(cell => ({ ...cell })));
    const { width, height } = gameState.settings;
    let minesPlaced = 0;

    while (minesPlaced < mines) {
      const row = Math.floor(Math.random() * height);
      const col = Math.floor(Math.random() * width);

      // Avoid first click position and already placed mines
      if ((row === firstClickRow && col === firstClickCol) || newGrid[row][col].isMine) {
        continue;
      }

      newGrid[row][col].isMine = true;
      minesPlaced++;
    }

    // Calculate neighbor mine counts
    for (let row = 0; row < height; row++) {
      for (let col = 0; col < width; col++) {
        if (!newGrid[row][col].isMine) {
          let count = 0;
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const nr = row + dr;
              const nc = col + dc;
              if (nr >= 0 && nr < height && nc >= 0 && nc < width && newGrid[nr][nc].isMine) {
                count++;
              }
            }
          }
          newGrid[row][col].neighborMines = count;
        }
      }
    }

    return newGrid;
  }, [gameState.settings]);

  // Reveal cell and adjacent empty cells
  const revealCells = useCallback((grid: Cell[][], startRow: number, startCol: number): { newGrid: Cell[][], revealedCount: number } => {
    const newGrid = grid.map(row => row.map(cell => ({ ...cell })));
    const { width, height } = gameState.settings;
    const visited = new Set<string>();
    const queue: [number, number][] = [[startRow, startCol]];
    let revealedCount = 0;

    while (queue.length > 0) {
      const [row, col] = queue.shift()!;
      const key = `${row}-${col}`;

      if (visited.has(key) || row < 0 || row >= height || col < 0 || col >= width) {
        continue;
      }

      visited.add(key);
      const cell = newGrid[row][col];

      if (cell.isFlagged || cell.isRevealed) {
        continue;
      }

      cell.isRevealed = true;
      revealedCount++;

      // If cell has no neighboring mines, reveal all neighbors
      if (cell.neighborMines === 0 && !cell.isMine) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            queue.push([row + dr, col + dc]);
          }
        }
      }
    }

    return { newGrid, revealedCount };
  }, [gameState.settings]);

  // Start timer
  const startTimer = useCallback(() => {
    if (timerInterval) clearInterval(timerInterval);
    
    const interval = setInterval(() => {
      setGameState(prev => ({ ...prev, timer: prev.timer + 1 }));
    }, 1000);
    
    setTimerInterval(interval);
  }, [timerInterval]);

  // Stop timer
  const stopTimer = useCallback(() => {
    if (timerInterval) {
      clearInterval(timerInterval);
      setTimerInterval(null);
    }
  }, [timerInterval]);

  // Initialize new game
  const initializeGame = useCallback((settings: GameSettings) => {
    stopTimer();
    setGameState({
      grid: createEmptyGrid(settings.width, settings.height),
      settings,
      status: 'ready',
      timer: 0,
      firstClick: true,
      flaggedCount: 0,
      revealedCount: 0
    });
  }, [createEmptyGrid, stopTimer]);

  // Handle cell left click
  const handleCellClick = useCallback((row: number, col: number) => {
    if (gameState.status === 'won' || gameState.status === 'lost') return;

    const cell = gameState.grid[row][col];
    if (cell.isRevealed || cell.isFlagged) return;

    setGameState(prev => {
      let newGrid = prev.grid;
      let newStatus = prev.status;
      let newRevealedCount = prev.revealedCount;

      // First click: place mines and start timer
      if (prev.firstClick) {
        newGrid = placeMines(prev.grid, prev.settings.mines, row, col);
        startTimer();
        newStatus = 'playing';
      }

      // Reveal cells
      if (newGrid[row][col].isMine) {
        // Game over - reveal all mines
        newGrid = newGrid.map(gridRow =>
          gridRow.map(gridCell => ({
            ...gridCell,
            isRevealed: gridCell.isMine ? true : gridCell.isRevealed
          }))
        );
        newStatus = 'lost';
        stopTimer();
        playExplosion();
        
        // Track stats for lost games
        updateGameStats(currentDifficulty, false, prev.timer);
      } else {
        const { newGrid: updatedGrid, revealedCount } = revealCells(newGrid, row, col);
        newGrid = updatedGrid;
        newRevealedCount = prev.revealedCount + revealedCount;
        
        // Play reveal sound for successful reveals
        if (revealedCount > 0) {
          playReveal();
        }

        // Check win condition
        const totalCells = prev.settings.width * prev.settings.height;
        if (newRevealedCount === totalCells - prev.settings.mines) {
          newStatus = 'won';
          stopTimer();
          playVictory();
          
          // Track stats for all games
          updateGameStats(currentDifficulty, true, prev.timer);
          
          // Check for new best time (only for preset difficulties)
          let isNewRecord = false;
          if (currentDifficulty !== 'custom') {
            isNewRecord = setBestTime(currentDifficulty as Exclude<Difficulty, 'custom'>, prev.timer);
          }
          
          return {
            ...prev,
            grid: newGrid,
            status: newStatus,
            firstClick: false,
            revealedCount: newRevealedCount,
            isNewRecord
          };
        }
      }

      return {
        ...prev,
        grid: newGrid,
        status: newStatus,
        firstClick: false,
        revealedCount: newRevealedCount
      };
    });
  }, [gameState.grid, gameState.status, placeMines, revealCells, startTimer, stopTimer, currentDifficulty]);

  // Handle cell right click (flag toggle)
  const handleCellRightClick = useCallback((row: number, col: number) => {
    if (gameState.status === 'won' || gameState.status === 'lost') return;

    const cell = gameState.grid[row][col];
    if (cell.isRevealed) return;

    setGameState(prev => {
      const newGrid = prev.grid.map(gridRow =>
        gridRow.map(gridCell =>
          gridCell.row === row && gridCell.col === col
            ? { ...gridCell, isFlagged: !gridCell.isFlagged }
            : gridCell
        )
      );

      const flaggedCount = newGrid.flat().filter(cell => cell.isFlagged).length;

      return {
        ...prev,
        grid: newGrid,
        flaggedCount
      };
    });
  }, [gameState.grid, gameState.status]);

  // Set difficulty preset
  const setDifficulty = useCallback((difficulty: Exclude<Difficulty, 'custom'>) => {
    setCurrentDifficulty(difficulty);
    initializeGame(DIFFICULTY_PRESETS[difficulty]);
  }, [initializeGame]);

  // Set custom game
  const setCustomGame = useCallback((settings: GameSettings) => {
    // Validate settings
    if (settings.width < 9 || settings.width > 30 ||
        settings.height < 9 || settings.height > 24 ||
        settings.mines < 10 || settings.mines > 99 ||
        settings.mines >= settings.width * settings.height) {
      return false;
    }
    setCurrentDifficulty('custom');
    initializeGame(settings);
    return true;
  }, [initializeGame]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (timerInterval) clearInterval(timerInterval);
    };
  }, [timerInterval]);

  return {
    gameState,
    handleCellClick,
    handleCellRightClick,
    setDifficulty,
    setCustomGame,
    initializeGame,
    currentDifficulty,
    getBestTimes
  };
}
