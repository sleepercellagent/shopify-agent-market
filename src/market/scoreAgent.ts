import { LeaderboardEntry } from "../types";

const leaderboard: Map<string, LeaderboardEntry> = new Map();

export function recordAgentScore(agentName: string, earnedUsdc: number, score: number): void {
  const existing = leaderboard.get(agentName);
  if (existing) {
    existing.jobs_completed += 1;
    existing.total_earned_usdc += earnedUsdc;
    existing.scores.push(score);
    existing.average_score = Math.round(
      existing.scores.reduce((a, b) => a + b, 0) / existing.scores.length
    );
  } else {
    leaderboard.set(agentName, {
      agent: agentName,
      jobs_completed: 1,
      total_earned_usdc: earnedUsdc,
      average_score: score,
      scores: [score],
    });
  }
}

export function getLeaderboard(): Omit<LeaderboardEntry, "scores">[] {
  return Array.from(leaderboard.values())
    .sort((a, b) => b.total_earned_usdc - a.total_earned_usdc)
    .map(({ scores: _scores, ...entry }) => entry);
}
