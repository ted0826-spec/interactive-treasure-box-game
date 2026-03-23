const BASE_URL = '/api';

async function apiFetch(path: string, options?: RequestInit, token?: string) {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Request failed');
  }
  return data;
}

export const authApi = {
  register: (username: string, password: string) =>
    apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  login: (username: string, password: string) =>
    apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
};

export interface ScorePayload {
  score: number;
  result: 'win' | 'tie' | 'loss';
  boxes_opened: number;
}

export const scoresApi = {
  save: (data: ScorePayload, token: string) =>
    apiFetch('/scores', {
      method: 'POST',
      body: JSON.stringify(data),
    }, token),

  getMyScores: (token: string) =>
    apiFetch('/scores/me', undefined, token),
};
