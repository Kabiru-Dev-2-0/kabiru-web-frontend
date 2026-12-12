import type { PracticePageData } from "@/types/practice";

export const practiceData: PracticePageData = {
  categories: [
    {
      id: "algoritma",
      label: "Algoritma",
      title: "Pilih topik materi",
      description: "Materi disusun berurutan dari dasar hingga tingkat lanjut. Selesaikan setiap topik untuk membuka materi berikutnya.",
    },
    {
      id: "pemrograman",
      label: "Pemrograman",
      title: "Bahasa Pemrograman",
      description: "Pilih bahasa yang ingin kamu pelajari, mulai dari dasar sampai membuat program sendiri.",
    },
  ],

  algorithmTopics: [
    {
      id: "pengenalan-algoritma",
      order: 1,
      title: "Apa itu Algoritma dan Mengapa Penting?",
      description: "Mengenal berbagai cara penyusunan algoritma (linear, branching, looping).",
    },
    {
      id: "bubble-sort",
      order: 2,
      title: "Mengenal Bubble Sort",
      description: "Mengenal apa itu Bubble Sort dan cara kerjanya.",
    },
  ],

  programmingLanguages: [
    {
      id: "python",
      name: "Python",
      icon: "python",
      status: "in-progress",
      statusLabel: "Dalam proses",
      progress: 50,
      completedMaterials: 3,
      totalMaterials: 6,
    },
    {
      id: "javascript",
      name: "Javascript",
      icon: "javascript",
      status: "not-started",
      statusLabel: "Belum dimulai",
      progress: 10,
      completedMaterials: 0,
      totalMaterials: 6,
    },
  ],
};
