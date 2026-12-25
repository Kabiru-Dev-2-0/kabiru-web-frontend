import { DashboardWidgetsData } from "./dashboard";

export interface Leaderboard {
  position: number;
  fullName: string;
  totalExp: number;
  avatarUrl: string | null;
  trend?: 'up' | 'down' | 'same';
  isCurrentUser?: boolean;
}

export type LeaderboardUser = Leaderboard;

export interface PeringkatData {
    topThree: Leaderboard[],
    leaderboards: Leaderboard[]
}

export interface PeringkatParam {
  limit?: number,
  page?: number
}