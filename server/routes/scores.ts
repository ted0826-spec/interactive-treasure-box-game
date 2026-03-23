import { Router, Response } from 'express';
import db from '../db';
import { verifyToken } from '../middleware/auth';
import { AuthRequest, GameScore } from '../types';

const router = Router();

router.post('/', verifyToken, (req: AuthRequest, res: Response): void => {
  const { score, result, boxes_opened } = req.body;

  if (score === undefined || !result || boxes_opened === undefined) {
    res.status(400).json({ error: 'score, result, and boxes_opened are required' });
    return;
  }

  if (!['win', 'tie', 'loss'].includes(result)) {
    res.status(400).json({ error: 'result must be win, tie, or loss' });
    return;
  }

  const stmt = db.prepare(
    'INSERT INTO game_scores (user_id, score, result, boxes_opened) VALUES (?, ?, ?, ?)'
  );
  const row = stmt.run(req.user!.id, score, result, boxes_opened);

  const saved = db.prepare('SELECT * FROM game_scores WHERE id = ?').get(row.lastInsertRowid) as GameScore;
  res.status(201).json(saved);
});

router.get('/me', verifyToken, (req: AuthRequest, res: Response): void => {
  const scores = db.prepare(
    'SELECT * FROM game_scores WHERE user_id = ? ORDER BY played_at DESC LIMIT 20'
  ).all(req.user!.id) as GameScore[];

  const stats = db.prepare(`
    SELECT
      COUNT(*) as total_games,
      COALESCE(MAX(score), 0) as best_score,
      SUM(CASE WHEN result = 'win' THEN 1 ELSE 0 END) as win_count
    FROM game_scores
    WHERE user_id = ?
  `).get(req.user!.id) as { total_games: number; best_score: number; win_count: number };

  res.json({ scores, stats });
});

export default router;
