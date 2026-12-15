import PracticePageContent from "@/components/practice/PracticePageContent";
import { fetchSubjects, fetchTopics } from "@/lib/api";
import type {
  PracticeAlgorithmTopic,
  PracticeProgrammingLanguage,
  PracticePageData,
} from "@/types/practice";

// Mapping nama subject / topic ke icon bahasa pemrograman yang ada di frontend
const LANG_ICON_MAP: Record<string, "python" | "javascript" | "php"> = {
  python: "python",
  javascript: "javascript",
  js: "javascript",
  php: "php",
};

function resolveLanguageIcon(name: string): "python" | "javascript" | "php" {
  const lower = name.toLowerCase();
  for (const [key, icon] of Object.entries(LANG_ICON_MAP)) {
    if (lower.includes(key)) return icon;
  }
  return "python"; // default fallback
}

export default async function PracticePage() {
  // Fetch data dari backend secara paralel
  let topics: Awaited<ReturnType<typeof fetchTopics>> = [];
  let subjects: Awaited<ReturnType<typeof fetchSubjects>> = [];

  try {
    [topics, subjects] = await Promise.all([
      fetchTopics("SMA"),
      fetchSubjects("SMA"),
    ]);
  } catch {
    // Jika backend tidak aktif, tampilkan halaman kosong dengan pesan
  }

  // Map topics backend → PracticeAlgorithmTopic
  const algorithmTopics: PracticeAlgorithmTopic[] = topics
    .filter((t) => t.status === "published")
    .map((t) => ({
      id: t.id,
      order: t.number,
      title: t.title,
      description: t.description ?? "Pelajari materi dan kerjakan latihan soal.",
    }));

  // Map subjects backend → PracticeProgrammingLanguage
  // Subject yang namanya mengandung nama bahasa pemrograman ditampilkan sebagai kartu bahasa.
  // Jika tidak ada subject yang cocok, tampilkan semua subject sebagai bahasa.
  const programmingLanguages: PracticeProgrammingLanguage[] = subjects.map((s) => ({
    id: s.id,
    name: s.name,
    icon: resolveLanguageIcon(s.name),
    status: s.publishedTopicCount > 0 ? "in-progress" : "not-started",
    statusLabel: s.publishedTopicCount > 0 ? "Tersedia" : "Belum tersedia",
    progress: s.publishedTopicCount > 0 ? 10 : 0,
    completedMaterials: 0,
    totalMaterials: s.publishedTopicCount,
  }));

  const data: PracticePageData = {
    categories: [
      {
        id: "algoritma",
        label: "Algoritma",
        title: "Pilih topik materi",
        description:
          "Materi disusun berurutan dari dasar hingga tingkat lanjut. Selesaikan setiap topik untuk membuka materi berikutnya.",
      },
      {
        id: "pemrograman",
        label: "Pemrograman",
        title: "Bahasa Pemrograman",
        description:
          "Pilih bahasa yang ingin kamu pelajari, mulai dari dasar sampai membuat program sendiri.",
      },
    ],
    algorithmTopics:
      algorithmTopics.length > 0
        ? algorithmTopics
        : [
            {
              id: "empty",
              order: 1,
              title: "Belum ada topik tersedia",
              description: "Topik akan muncul di sini setelah dipublikasikan oleh pengajar.",
            },
          ],
    programmingLanguages:
      programmingLanguages.length > 0
        ? programmingLanguages
        : [
            {
              id: "empty",
              name: "Belum ada bahasa pemrograman",
              icon: "python",
              status: "not-started",
              statusLabel: "Belum tersedia",
              progress: 0,
              completedMaterials: 0,
              totalMaterials: 0,
            },
          ],
  };

  return <PracticePageContent data={data} />;
}
