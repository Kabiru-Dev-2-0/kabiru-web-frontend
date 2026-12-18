/** GET /students/me/profile */
export interface StudentProfile {
  name: string;
  avatarUrl: string | null;
  rank: { name: string; menu: string; averagePoint: number } | null;
  position: number | null;
  challengesToday: {
    completed: number;
    total: number;
    items: {
      id: string;
      code: string;
      title: string;
      description: string | null;
      progress: number;
      target: number;
      completed: boolean;
    }[];
  };
  streak: number;
  exp: {
    total: number | string;
    currentLevel: string | null;
    nextLevel: string | null;
    toNextLevel: number;
  };
}
