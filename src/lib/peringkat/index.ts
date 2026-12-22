import type { Leaderboard, PeringkatData } from "@/types/peringkat";
import type { StudentProfile } from "@/types/studentProfile";
import { DEFAULT_AVATAR, TOP_LIMIT } from "./constant";

/**
 * Memformat data leaderboard dari API `/progress/leaderboard`
 * dan menandai/menambahkan data user saat ini berdasarkan `/students/me/profile`.
 */
export function formatPeringkatData(
  items: Leaderboard[],
  studentProfile?: StudentProfile | null,
): PeringkatData {
  const sorted = [...items].sort((a, b) => a.position - b.position);
  const position = studentProfile?.position ?? null;

  let leaderboards: Leaderboard[] = sorted;

  if (typeof position === "number" && position > 0) {
    if (position <= TOP_LIMIT) {
      leaderboards = sorted.map((item) =>
        item.position === position ? { ...item, isCurrentUser: true } : item,
      );
    } else {
      const currentUserEntry: Leaderboard = {
        position: position,
        fullName: studentProfile?.name || "Kamu",
        totalExp: Number(studentProfile?.exp.total ?? 0),
        avatarUrl: studentProfile?.avatarUrl ?? DEFAULT_AVATAR,
        isCurrentUser: true,
      };

      leaderboards = [...sorted, currentUserEntry];
    }
  }

  // Podium mengharapkan urutan [rank2, rank1, rank3]
  const topThree: Leaderboard[] =
    sorted.length >= 3 ? [sorted[1], sorted[0], sorted[2]] : sorted;

  return {
    topThree,
    leaderboards,
  };
}
