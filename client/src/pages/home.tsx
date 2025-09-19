import { Bomb } from 'lucide-react';
import { useMinesweeper } from '@/hooks/use-minesweeper';
import { GameControls } from '@/components/minesweeper/game-controls';
import { GameBoard } from '@/components/minesweeper/game-board';

export default function Home() {
  const {
    gameState,
    handleCellClick,
    handleCellRightClick,
    setDifficulty,
    setCustomGame,
    initializeGame
  } = useMinesweeper();

  const handleNewGame = () => {
    initializeGame(gameState.settings);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Game Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2 flex items-center justify-center gap-3">
            <Bomb className="w-10 h-10 text-destructive" />
            踩地雷遊戲
          </h1>
          <p className="text-muted-foreground">經典掃雷遊戲 - 找出所有地雷，避免踩雷！</p>
        </div>

        {/* Game Controls */}
        <div className="mb-6">
          <GameControls
            gameState={gameState}
            onSetDifficulty={setDifficulty}
            onSetCustomGame={setCustomGame}
            onNewGame={handleNewGame}
          />
        </div>

        {/* Game Board */}
        <GameBoard
          gameState={gameState}
          onCellClick={handleCellClick}
          onCellRightClick={handleCellRightClick}
        />
      </div>
    </div>
  );
}
