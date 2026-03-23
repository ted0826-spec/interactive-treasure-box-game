import { Request } from 'express';

export interface User {
  id: number;
  username: string;
  password: string;
  created_at: number;
}

export interface GameScore {
  id: number;
  user_id: number;
  score: number;
  result: 'win' | 'tie' | 'loss';
  boxes_opened: number;
  played_at: number;
}

export interface JwtPayload {
  id: number;
  username: string;
}

export interface AuthRequest extends Request {
  user?: JwtPayload;
}
