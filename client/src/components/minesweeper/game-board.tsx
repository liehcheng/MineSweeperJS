import { GameCell } from './game-cell';
import { GameState } from '@/types/minesweeper';
import { Card, CardContent } from '@/components/ui/card';

interface GameBoardProps {
  gameState: GameState;
  onCellClick: (row: number, col: number) => void;
  onCellRightClick: (row: number, col: number) => void;
}

export function GameBoard({ gameState, onCellClick, onCellRightClick }: GameBoardProps) {
  const getGameStatusText = () => {
    switch (gameState.status) {
      case 'ready':
        return '選擇難度開始遊戲';
      case 'playing':
        return '遊戲進行中...';
      case 'won':
        return '🎉 恭喜獲勝！';
      case 'lost':
        return '💥 遊戲結束';
      default:
        return '';
    }
  };

  const getGameStatusClassName = () => {
    switch (gameState.status) {
      case 'ready':
        return 'text-xl font-semibold text-muted-foreground';
      case 'playing':
        return 'text-xl font-semibold text-primary';
      case 'won':
        return 'text-xl font-semibold text-green-600';
      case 'lost':
        return 'text-xl font-semibold text-destructive';
      default:
        return 'text-xl font-semibold text-muted-foreground';
    }
  };

  const getGridClassName = () => {
    const { width } = gameState.settings;
    let gridClass = 'game-grid';
    
    if (width === 9) {
      gridClass += ' grid-9x9';
    } else if (width === 16) {
      gridClass += ' grid-16x16';
    } else if (width === 30) {
      gridClass += ' grid-30x16';
    } else {
      gridClass += ` custom-grid`;
    }
    
    return gridClass;
  };

  return (
    <Card className="shadow-lg">
      <CardContent className="p-6">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-4 bg-muted px-4 py-2 rounded-lg">
            <span className="text-sm text-muted-foreground">左鍵：翻開格子</span>
            <span className="text-sm text-muted-foreground">右鍵：標記旗幟</span>
          </div>
        </div>

        {/* Game Status Display */}
        <div className="text-center mb-6">
          <div className={getGameStatusClassName()} data-testid="text-game-status">
            {getGameStatusText()}
          </div>
          {gameState.isNewRecord && gameState.status === 'won' && (
            <div className="mt-2 text-lg font-bold text-yellow-600 animate-pulse" data-testid="text-new-record">
              🏆 新記錄！
            </div>
          )}
        </div>

        {/* Game Grid */}
        <div 
          className={getGridClassName()}
          style={{
            gridTemplateColumns: `repeat(${gameState.settings.width}, 1fr)`,
            display: 'grid',
            gap: '1px',
            background: '#cbd5e1',
            padding: '1px',
            borderRadius: '8px',
            maxWidth: 'fit-content',
            margin: '0 auto'
          }}
          data-testid="game-grid"
        >
          {gameState.grid.flat().map((cell) => (
            <GameCell
              key={`${cell.row}-${cell.col}`}
              cell={cell}
              onLeftClick={onCellClick}
              onRightClick={onCellRightClick}
              gameStatus={gameState.status}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
