import { Cell } from '@/types/minesweeper';
import { Flag, Bomb } from 'lucide-react';
import { playClick, playFlag } from '@/lib/sounds';

interface GameCellProps {
  cell: Cell;
  onLeftClick: (row: number, col: number) => void;
  onRightClick: (row: number, col: number) => void;
  gameStatus: 'ready' | 'playing' | 'won' | 'lost';
}

export function GameCell({ cell, onLeftClick, onRightClick, gameStatus }: GameCellProps) {
  const handleClick = () => {
    if (!cell.isRevealed && !cell.isFlagged) {
      playClick();
    }
    onLeftClick(cell.row, cell.col);
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!cell.isRevealed) {
      playFlag();
    }
    onRightClick(cell.row, cell.col);
  };

  const getCellContent = () => {
    if (cell.isFlagged && !cell.isRevealed) {
      return <Flag className="w-4 h-4 text-orange-600" data-testid={`flag-${cell.row}-${cell.col}`} />;
    }

    if (cell.isRevealed) {
      if (cell.isMine) {
        return <Bomb className="w-4 h-4 text-destructive" data-testid={`mine-${cell.row}-${cell.col}`} />;
      }
      
      if (cell.neighborMines > 0) {
        return (
          <span 
            className={`number-${cell.neighborMines} font-bold`}
            data-testid={`number-${cell.row}-${cell.col}`}
          >
            {cell.neighborMines}
          </span>
        );
      }
    }

    return null;
  };

  const getCellClassName = () => {
    let baseClass = "cell flex items-center justify-center font-bold cursor-pointer transition-all duration-100";
    
    if (cell.isRevealed) {
      if (cell.isMine) {
        baseClass += " mine bg-red-100 border border-red-300";
      } else {
        baseClass += " revealed bg-slate-100 border border-slate-300";
      }
    } else if (cell.isFlagged) {
      baseClass += " flagged bg-yellow-100 border border-yellow-300";
    } else {
      baseClass += " bg-white border border-border hover:transform hover:-translate-y-0.5 hover:shadow-md";
    }

    return baseClass;
  };

  return (
    <div
      className={getCellClassName()}
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      data-testid={`cell-${cell.row}-${cell.col}`}
      style={{
        aspectRatio: '1',
        minWidth: window.innerWidth < 768 ? '24px' : '32px',
        minHeight: window.innerWidth < 768 ? '24px' : '32px',
        fontSize: window.innerWidth < 768 ? '12px' : '14px'
      }}
    >
      {getCellContent()}
    </div>
  );
}
