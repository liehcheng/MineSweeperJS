import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Sliders, Cog, ChartLine, RotateCcw, Trophy, Volume2, VolumeX, BarChart3 } from 'lucide-react';
import { GameState, GameSettings, Difficulty } from '@/types/minesweeper';
import { getBestTimes, formatTime } from '@/lib/storage';
import { setSoundEnabled, isSoundEnabled } from '@/lib/sounds';
import { GameStatsModal } from './game-stats-modal';

interface GameControlsProps {
  gameState: GameState;
  onSetDifficulty: (difficulty: Exclude<Difficulty, 'custom'>) => void;
  onSetCustomGame: (settings: GameSettings) => boolean;
  onNewGame: () => void;
}

export function GameControls({ gameState, onSetDifficulty, onSetCustomGame, onNewGame }: GameControlsProps) {
  const [customWidth, setCustomWidth] = useState(9);
  const [customHeight, setCustomHeight] = useState(9);
  const [customMines, setCustomMines] = useState(10);
  const [activeDifficulty, setActiveDifficulty] = useState<Exclude<Difficulty, 'custom'>>('easy');
  const [bestTimes, setBestTimes] = useState(getBestTimes());
  const [soundEnabled, setSoundEnabledState] = useState(isSoundEnabled());

  useEffect(() => {
    setBestTimes(getBestTimes());
  }, [gameState.status]);

  const toggleSound = () => {
    const newState = !soundEnabled;
    setSoundEnabled(newState);
    setSoundEnabledState(newState);
  };

  const handleDifficultyClick = (difficulty: Exclude<Difficulty, 'custom'>) => {
    setActiveDifficulty(difficulty);
    onSetDifficulty(difficulty);
  };

  const handleCustomGame = () => {
    const success = onSetCustomGame({
      width: customWidth,
      height: customHeight,
      mines: customMines
    });

    if (!success) {
      alert('請檢查輸入值是否在有效範圍內');
    }
  };

  const remainingMines = gameState.settings.mines - gameState.flaggedCount;

  return (
    <Card className="shadow-lg">
      <CardContent className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Difficulty Selection */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-card-foreground mb-3 flex items-center">
              <Sliders className="w-5 h-5 mr-2 text-primary" />
              難度選擇
            </h3>
            <div className="space-y-2">
              <Button
                variant={activeDifficulty === 'easy' ? 'default' : 'secondary'}
                className="w-full"
                onClick={() => handleDifficultyClick('easy')}
                data-testid="button-difficulty-easy"
              >
                簡單 (9×9, 10雷)
              </Button>
              <Button
                variant={activeDifficulty === 'medium' ? 'default' : 'secondary'}
                className="w-full"
                onClick={() => handleDifficultyClick('medium')}
                data-testid="button-difficulty-medium"
              >
                中等 (16×16, 40雷)
              </Button>
              <Button
                variant={activeDifficulty === 'hard' ? 'default' : 'secondary'}
                className="w-full"
                onClick={() => handleDifficultyClick('hard')}
                data-testid="button-difficulty-hard"
              >
                困難 (30×16, 99雷)
              </Button>
            </div>
          </div>

          {/* Custom Settings */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-card-foreground mb-3 flex items-center">
              <Cog className="w-5 h-5 mr-2 text-primary" />
              自訂設定
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label htmlFor="custom-width" className="text-sm font-medium mb-1">寬度</Label>
                <Input
                  id="custom-width"
                  type="number"
                  placeholder="9-30"
                  min={9}
                  max={30}
                  value={customWidth}
                  onChange={(e) => setCustomWidth(Number(e.target.value))}
                  className="text-sm"
                  data-testid="input-custom-width"
                />
              </div>
              <div>
                <Label htmlFor="custom-height" className="text-sm font-medium mb-1">高度</Label>
                <Input
                  id="custom-height"
                  type="number"
                  placeholder="9-24"
                  min={9}
                  max={24}
                  value={customHeight}
                  onChange={(e) => setCustomHeight(Number(e.target.value))}
                  className="text-sm"
                  data-testid="input-custom-height"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="custom-mines" className="text-sm font-medium mb-1">地雷數量</Label>
              <Input
                id="custom-mines"
                type="number"
                placeholder="10-99"
                min={10}
                max={99}
                value={customMines}
                onChange={(e) => setCustomMines(Number(e.target.value))}
                className="text-sm"
                data-testid="input-custom-mines"
              />
            </div>
            <Button
              variant="outline"
              className="w-full"
              onClick={handleCustomGame}
              data-testid="button-custom-game"
            >
              開始自訂遊戲
            </Button>
          </div>

          {/* Best Times */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-card-foreground mb-3 flex items-center">
              <Trophy className="w-5 h-5 mr-2 text-yellow-600" />
              最佳記錄
            </h3>
            <div className="space-y-2">
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">簡單:</span>
                <span className="font-mono" data-testid="text-best-easy">
                  {bestTimes.easy ? formatTime(bestTimes.easy) : '--:--'}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">中等:</span>
                <span className="font-mono" data-testid="text-best-medium">
                  {bestTimes.medium ? formatTime(bestTimes.medium) : '--:--'}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">困難:</span>
                <span className="font-mono" data-testid="text-best-hard">
                  {bestTimes.hard ? formatTime(bestTimes.hard) : '--:--'}
                </span>
              </div>
            </div>
            <GameStatsModal>
              <Button
                variant="outline"
                className="w-full mt-3"
                data-testid="button-view-stats"
              >
                <BarChart3 className="w-4 h-4 mr-2" />
                查看統計
              </Button>
            </GameStatsModal>
          </div>
        </div>

        {/* Game Stats Section */}
        <div className="mt-6">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-card-foreground mb-3 flex items-center">
              <ChartLine className="w-5 h-5 mr-2 text-primary" />
              遊戲狀態
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-muted rounded-lg p-3 text-center">
                <div className="text-2xl font-bold text-destructive" data-testid="text-mine-count">
                  {remainingMines}
                </div>
                <div className="text-sm text-muted-foreground">剩餘地雷</div>
              </div>
              <div className="bg-muted rounded-lg p-3 text-center">
                <div className="text-2xl font-bold text-primary" data-testid="text-timer">
                  {gameState.timer.toString().padStart(3, '0')}
                </div>
                <div className="text-sm text-muted-foreground">計時 (秒)</div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                className="flex-1"
                onClick={onNewGame}
                data-testid="button-new-game"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                重新開始
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={toggleSound}
                data-testid="button-toggle-sound"
                title={soundEnabled ? "關閉音效" : "開啟音效"}
              >
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4" />
                ) : (
                  <VolumeX className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
