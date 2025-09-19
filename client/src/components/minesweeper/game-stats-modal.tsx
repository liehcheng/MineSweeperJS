import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, Trophy, Clock, Target, Percent } from 'lucide-react';
import { getGameStats, formatTime } from '@/lib/storage';
import { Difficulty } from '@/types/minesweeper';

interface StatsDisplayProps {
  difficulty: Exclude<Difficulty, 'custom'>;
  stats: {
    gamesPlayed: number;
    gamesWon: number;
    totalTime: number;
    totalWinTime: number;
  };
}

function StatsDisplay({ difficulty, stats }: StatsDisplayProps) {
  const winRate = stats.gamesPlayed > 0 ? Math.round((stats.gamesWon / stats.gamesPlayed) * 100) : 0;
  const avgTime = stats.gamesWon > 0 ? Math.round(stats.totalWinTime / stats.gamesWon) : 0;

  const getDifficultyLabel = (diff: Exclude<Difficulty, 'custom'>) => {
    switch (diff) {
      case 'easy': return '簡單';
      case 'medium': return '中等';
      case 'hard': return '困難';
    }
  };

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <Trophy className="w-5 h-5 text-yellow-600" />
          {getDifficultyLabel(difficulty)}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary" data-testid={`stat-games-played-${difficulty}`}>
              {stats.gamesPlayed}
            </div>
            <div className="text-sm text-muted-foreground">總遊戲數</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600" data-testid={`stat-games-won-${difficulty}`}>
              {stats.gamesWon}
            </div>
            <div className="text-sm text-muted-foreground">獲勝次數</div>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600" data-testid={`stat-win-rate-${difficulty}`}>
              {winRate}%
            </div>
            <div className="text-sm text-muted-foreground">勝率</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600" data-testid={`stat-avg-time-${difficulty}`}>
              {avgTime > 0 ? formatTime(avgTime) : '--:--'}
            </div>
            <div className="text-sm text-muted-foreground">平均時間</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface GameStatsModalProps {
  children: React.ReactNode;
}

export function GameStatsModal({ children }: GameStatsModalProps) {
  const [stats, setStats] = useState(getGameStats());
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setStats(getGameStats());
    }
  }, [isOpen]);

  const allStats = stats.easy.gamesPlayed + stats.medium.gamesPlayed + stats.hard.gamesPlayed + stats.custom.gamesPlayed;
  const allWins = stats.easy.gamesWon + stats.medium.gamesWon + stats.hard.gamesWon + stats.custom.gamesWon;
  const overallWinRate = allStats > 0 ? Math.round((allWins / allStats) * 100) : 0;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-primary" />
            遊戲統計
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Overall Stats */}
          <Card className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <Target className="w-5 h-5 text-primary" />
                總體統計
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-3xl font-bold text-primary" data-testid="stat-total-games">
                    {allStats}
                  </div>
                  <div className="text-sm text-muted-foreground">總遊戲數</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-green-600" data-testid="stat-total-wins">
                    {allWins}
                  </div>
                  <div className="text-sm text-muted-foreground">總獲勝數</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-blue-600" data-testid="stat-overall-win-rate">
                    {overallWinRate}%
                  </div>
                  <div className="text-sm text-muted-foreground">總勝率</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Difficulty-specific stats */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-card-foreground mb-3 flex items-center gap-2">
              <Percent className="w-5 h-5 text-primary" />
              各難度統計
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <StatsDisplay difficulty="easy" stats={stats.easy} />
              <StatsDisplay difficulty="medium" stats={stats.medium} />
              <StatsDisplay difficulty="hard" stats={stats.hard} />
            </div>
          </div>

          {/* Custom games stats if any */}
          {stats.custom.gamesPlayed > 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-card-foreground mb-3 flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary" />
                自訂遊戲統計
              </h3>
              <Card>
                <CardContent className="pt-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-primary" data-testid="stat-custom-games">
                        {stats.custom.gamesPlayed}
                      </div>
                      <div className="text-sm text-muted-foreground">遊戲數</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600" data-testid="stat-custom-wins">
                        {stats.custom.gamesWon}
                      </div>
                      <div className="text-sm text-muted-foreground">獲勝數</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-3">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600" data-testid="stat-custom-win-rate">
                        {stats.custom.gamesPlayed > 0 ? Math.round((stats.custom.gamesWon / stats.custom.gamesPlayed) * 100) : 0}%
                      </div>
                      <div className="text-sm text-muted-foreground">勝率</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600" data-testid="stat-custom-avg-time">
                        {stats.custom.gamesWon > 0 ? formatTime(Math.round(stats.custom.totalWinTime / stats.custom.gamesWon)) : '--:--'}
                      </div>
                      <div className="text-sm text-muted-foreground">平均時間</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}