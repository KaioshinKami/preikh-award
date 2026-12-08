import { apiRequest } from '@/shared/api/api';

export type Leaderboard = {
  leaders: { name: string; best: number; isMe: boolean }[];
  me: { best: number; rank: number } | null;
};

export function fetchLeaderboard(): Promise<Leaderboard> {
  return apiRequest<Leaderboard>('/game/leaderboard');
}

// A round is started on the server, so a score only counts after a round really played.
export async function startRound(): Promise<string> {
  const { id } = await apiRequest<{ id: string }>('/game/rounds', { method: 'POST' });
  return id;
}

export async function finishRound(id: string, score: number): Promise<void> {
  await apiRequest(`/game/rounds/${id}/finish`, { method: 'POST', body: { score } });
}
