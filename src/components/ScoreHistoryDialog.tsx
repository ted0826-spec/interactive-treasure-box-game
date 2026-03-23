import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { scoresApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

interface GameScore {
  id: number;
  score: number;
  result: 'win' | 'tie' | 'loss';
  boxes_opened: number;
  played_at: number;
}

interface Stats {
  total_games: number;
  best_score: number;
  win_count: number;
}

export function ScoreHistoryDialog() {
  const { token } = useAuth();
  const [open, setOpen] = useState(false);
  const [scores, setScores] = useState<GameScore[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !token) return;
    setLoading(true);
    scoresApi.getMyScores(token)
      .then((data: { scores: GameScore[]; stats: Stats }) => {
        setScores(data.scores);
        setStats(data.stats);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [open, token]);

  const resultLabel = (result: string) => {
    if (result === 'win') return <span className="text-green-600 font-medium">勝利 🎉</span>;
    if (result === 'tie') return <span className="text-yellow-600 font-medium">平局 🤝</span>;
    return <span className="text-red-600 font-medium">失敗 💀</span>;
  };

  const formatDate = (ts: number) => {
    return new Date(ts * 1000).toLocaleString('zh-TW', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">歷史記錄</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>遊戲歷史記錄</DialogTitle>
        </DialogHeader>

        {loading ? (
          <p className="text-center text-amber-700 py-8">載入中...</p>
        ) : (
          <>
            {stats && (
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="text-center p-3 bg-amber-50 rounded-lg border border-amber-200">
                  <div className="text-2xl font-bold text-amber-900">{stats.total_games}</div>
                  <div className="text-xs text-amber-600">總場次</div>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-lg border border-green-200">
                  <div className="text-2xl font-bold text-green-700">${stats.best_score}</div>
                  <div className="text-xs text-green-600">最高分</div>
                </div>
                <div className="text-center p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="text-2xl font-bold text-blue-700">
                    {stats.total_games > 0
                      ? Math.round((stats.win_count / stats.total_games) * 100)
                      : 0}%
                  </div>
                  <div className="text-xs text-blue-600">勝率</div>
                </div>
              </div>
            )}

            {scores.length === 0 ? (
              <p className="text-center text-amber-600 py-8">尚無遊戲記錄</p>
            ) : (
              <div className="max-h-72 overflow-y-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>時間</TableHead>
                      <TableHead className="text-right">分數</TableHead>
                      <TableHead className="text-center">結果</TableHead>
                      <TableHead className="text-center">開箱數</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {scores.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell className="text-sm text-gray-500">{formatDate(s.played_at)}</TableCell>
                        <TableCell className={`text-right font-medium ${s.score >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          ${s.score}
                        </TableCell>
                        <TableCell className="text-center">{resultLabel(s.result)}</TableCell>
                        <TableCell className="text-center text-gray-500">{s.boxes_opened}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
