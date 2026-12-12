import type { PracticeStudyCaseResult } from "@/types/practiceStudyCaseResult";

export const practiceStudyCaseResultData: PracticeStudyCaseResult[] = [
  // =====================================================
  // 1. PEMROGRAMAN - PYTHON
  // =====================================================
  {
    category: "pemrograman",
    itemId: "python",
    level: "Expert",
    score: 90,
    rating: "Excellent",
    feedback:
      "Penggunaan float() untuk menerima input menunjukkan pemahaman bahwa nilai yang dihitung sebaiknya berupa angka desimal, bukan integer biasa. Kode ini sudah benar dan hasil akhirnya tepat sesuai dengan expected output (6.0). Siswa belum memakai fungsi untuk menghitung rata-rata sehingga kode tidak reusable, meskipun soal hanya menyebutkan average of the three numbers, bukan perlu pendekatan yang lebih kompleks.",
    criteria: [
      { id: "functionality", label: "Fungsionalitas", chartLabel: "Fungsi", score: 95 },
      { id: "logic", label: "Logika", chartLabel: "Logika", score: 90 },
      { id: "syntax", label: "Syntax", chartLabel: "Syntax", score: 100 },
      { id: "code-style", label: "Code Style", chartLabel: "Style", score: 85 },
      { id: "documentation", label: "Dokumentasi", chartLabel: "Dokumentasi", score: 75 },
      { id: "concept", label: "Konsep", chartLabel: "Konsep", score: 90 },
    ],
  },

  // =====================================================
  // 2. PEMROGRAMAN - JAVASCRIPT
  // =====================================================
  {
    category: "pemrograman",
    itemId: "javascript",
    level: "Expert",
    score: 88,
    rating: "Excellent",
    feedback:
      "Program telah menunjukkan pemahaman yang baik mengenai penggunaan variabel, tipe data, dan operator JavaScript. Struktur kode dapat dijalankan dan menghasilkan output sesuai kebutuhan soal. Penggunaan fungsi serta komentar yang lebih informatif dapat ditingkatkan agar kode lebih mudah digunakan kembali dan dipelihara.",
    criteria: [
      { id: "functionality", label: "Fungsionalitas", chartLabel: "Fungsi", score: 92 },
      { id: "logic", label: "Logika", chartLabel: "Logika", score: 90 },
      { id: "syntax", label: "Syntax", chartLabel: "Syntax", score: 100 },
      { id: "code-style", label: "Code Style", chartLabel: "Style", score: 82 },
      { id: "documentation", label: "Dokumentasi", chartLabel: "Dokumentasi", score: 75 },
      { id: "concept", label: "Konsep", chartLabel: "Konsep", score: 88 },
    ],
  },

  // =====================================================
  // 3. ALGORITMA - PENGENALAN ALGORITMA
  // =====================================================
  {
    category: "algoritma",
    itemId: "pengenalan-algoritma",
    level: "Expert",
    score: 92,
    rating: "Excellent",
    feedback:
      "Penyelesaian soal menunjukkan bahwa langkah-langkah algoritma telah disusun secara logis dan sistematis. Penggunaan input, proses, dan output sudah tepat. Alur penyelesaian dapat dipahami dengan baik. Untuk peningkatan berikutnya, perhatikan pemilihan nama variabel dan dokumentasi agar representasi algoritma semakin mudah dipahami.",
    criteria: [
      { id: "functionality", label: "Fungsionalitas", chartLabel: "Fungsi", score: 95 },
      { id: "logic", label: "Logika", chartLabel: "Logika", score: 96 },
      { id: "syntax", label: "Syntax", chartLabel: "Syntax", score: 100 },
      { id: "code-style", label: "Code Style", chartLabel: "Style", score: 88 },
      { id: "documentation", label: "Dokumentasi", chartLabel: "Dokumentasi", score: 80 },
      { id: "concept", label: "Konsep", chartLabel: "Konsep", score: 93 },
    ],
  },

  // =====================================================
  // 4. ALGORITMA - BUBBLE SORT
  // =====================================================
  {
    category: "algoritma",
    itemId: "bubble-sort",
    level: "Expert",
    score: 90,
    rating: "Excellent",
    feedback:
      "Penyelesaian menunjukkan pemahaman mengenai proses perbandingan elemen yang bersebelahan dan pertukaran posisi pada Bubble Sort. Penggunaan perulangan dan kondisi sudah sesuai dengan konsep algoritma pengurutan. Optimasi menggunakan penanda pertukaran serta penjelasan kompleksitas waktu dapat terus diperhatikan untuk meningkatkan kualitas penyelesaian.",
    criteria: [
      { id: "functionality", label: "Fungsionalitas", chartLabel: "Fungsi", score: 94 },
      { id: "logic", label: "Logika", chartLabel: "Logika", score: 92 },
      { id: "syntax", label: "Syntax", chartLabel: "Syntax", score: 100 },
      { id: "code-style", label: "Code Style", chartLabel: "Style", score: 86 },
      { id: "documentation", label: "Dokumentasi", chartLabel: "Dokumentasi", score: 78 },
      { id: "concept", label: "Konsep", chartLabel: "Konsep", score: 90 },
    ],
  },
];
