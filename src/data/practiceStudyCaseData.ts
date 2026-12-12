import type { PracticeStudyCase } from "@/types/practiceStudyCase";

export const practiceStudyCaseData: PracticeStudyCase[] = [
  // =====================================================
  // 1. PEMROGRAMAN - PYTHON
  // =====================================================
  {
    id: "python-study-case",
    category: "pemrograman",
    itemId: "python",
    moduleLabel: "STUDI KASUS · MODUL PEMROGRAMAN",
    title: "Python",
    description: "Kerjakan soal, lalu submit untuk melihat hasil. Setelah submit, jawaban tidak dapat diubah kembali.",
    language: "python",
    filename: "main.py",
    questions: [
      {
        id: "python-1",
        title: "Rata-rata Tiga Angka",
        description: "Buatlah program untuk menghitung rata-rata dari tiga angka, kemudian tampilkan hasil perhitungannya.",
        expectedOutput: "Rata-rata: 7.0",
        starterCode: `a = 5
b = 7
c = 9

# TODO: Hitung rata-rata ketiga angka

# TODO: Tampilkan hasilnya
`,
      },
      {
        id: "python-2",
        title: "Menukar Dua Variabel",
        description: "Buatlah program yang menukar isi variabel a dan b, lalu tampilkan nilainya sebelum dan sesudah ditukar.",
        expectedOutput: "sebelum: a = 5, b = 2\nsesudah: a = 2, b = 5",
        starterCode: `a = 5
b = 2

print(f"sebelum: a = {a}, b = {b}")

# TODO: Tukar nilai variabel a dan b

print(f"sesudah: a = {a}, b = {b}")
`,
      },
      {
        id: "python-3",
        title: "Luas dan Keliling Persegi Panjang",
        description: "Buatlah program untuk menghitung luas dan keliling persegi panjang dengan panjang 8 dan lebar 5.",
        expectedOutput: "Luas: 40\nKeliling: 26",
        starterCode: `panjang = 8
lebar = 5

# TODO: Hitung luas persegi panjang

# TODO: Hitung keliling persegi panjang

print("Luas:", luas)
print("Keliling:", keliling)
`,
      },
      {
        id: "python-4",
        title: "Bilangan Genap atau Ganjil",
        description: "Buatlah program untuk menentukan apakah angka 7 termasuk bilangan genap atau ganjil menggunakan operator modulo.",
        expectedOutput: "7 adalah bilangan ganjil",
        starterCode: `angka = 7

# TODO: Periksa apakah angka habis dibagi 2

# TODO: Tampilkan hasil pemeriksaan
`,
      },
    ],
  },

  // =====================================================
  // 2. PEMROGRAMAN - JAVASCRIPT
  // =====================================================
  {
    id: "javascript-study-case",
    category: "pemrograman",
    itemId: "javascript",
    moduleLabel: "STUDI KASUS · MODUL PEMROGRAMAN",
    title: "JavaScript",
    description: "Kerjakan soal, lalu submit untuk melihat hasil. Setelah submit, jawaban tidak dapat diubah kembali.",
    language: "javascript",
    filename: "main.js",
    questions: [
      {
        id: "javascript-1",
        title: "Rata-rata Tiga Angka",
        description: "Buatlah program untuk menghitung rata-rata dari tiga angka, kemudian tampilkan hasil perhitungannya.",
        expectedOutput: "Rata-rata: 7",
        starterCode: `let a = 5;
let b = 7;
let c = 9;

// TODO: Hitung rata-rata ketiga angka

// TODO: Tampilkan hasilnya
`,
      },
      {
        id: "javascript-2",
        title: "Menukar Dua Variabel",
        description: "Buatlah program yang menukar isi variabel a dan b, lalu tampilkan nilainya sebelum dan sesudah ditukar.",
        expectedOutput: "sebelum: a = 5, b = 2\nsesudah: a = 2, b = 5",
        starterCode: `let a = 5;
let b = 2;

console.log(\`sebelum: a = \${a}, b = \${b}\`);

// TODO: Tukar nilai variabel a dan b

console.log(\`sesudah: a = \${a}, b = \${b}\`);
`,
      },
      {
        id: "javascript-3",
        title: "Luas dan Keliling Persegi Panjang",
        description: "Buatlah program untuk menghitung luas dan keliling persegi panjang dengan panjang 8 dan lebar 5.",
        expectedOutput: "Luas: 40\nKeliling: 26",
        starterCode: `let panjang = 8;
let lebar = 5;

// TODO: Hitung luas persegi panjang

// TODO: Hitung keliling persegi panjang

console.log("Luas:", luas);
console.log("Keliling:", keliling);
`,
      },
      {
        id: "javascript-4",
        title: "Bilangan Genap atau Ganjil",
        description: "Buatlah program untuk menentukan apakah angka 7 termasuk bilangan genap atau ganjil menggunakan operator modulo.",
        expectedOutput: "7 adalah bilangan ganjil",
        starterCode: `let angka = 7;

// TODO: Periksa apakah angka habis dibagi 2

// TODO: Tampilkan hasil pemeriksaan
`,
      },
    ],
  },

  // =====================================================
  // 3. ALGORITMA - PENGENALAN ALGORITMA
  // =====================================================
  {
    id: "pengenalan-algoritma-study-case",
    category: "algoritma",
    itemId: "pengenalan-algoritma",
    moduleLabel: "STUDI KASUS · MODUL ALGORITMA",
    title: "Pengenalan Algoritma",
    description: "Kerjakan soal dengan menerapkan konsep algoritma, lalu submit untuk melihat hasil. Setelah submit, jawaban tidak dapat diubah kembali.",
    language: "python",
    filename: "main.py",
    questions: [
      {
        id: "algorithm-intro-1",
        title: "Menghitung Luas Persegi Panjang",
        description: "Buatlah algoritma untuk menghitung luas persegi panjang berdasarkan panjang 8 dan lebar 5.",
        expectedOutput: "Luas persegi panjang: 40",
        starterCode: `panjang = 8
lebar = 5

# TODO: Buat proses menghitung luas

# TODO: Tampilkan hasil
`,
      },
      {
        id: "algorithm-intro-2",
        title: "Menentukan Bilangan Genap",
        description: "Buatlah algoritma untuk menentukan apakah angka 12 merupakan bilangan genap atau ganjil.",
        expectedOutput: "12 adalah bilangan genap",
        starterCode: `angka = 12

# TODO: Buat kondisi untuk menentukan bilangan genap atau ganjil

# TODO: Tampilkan hasil
`,
      },
      {
        id: "algorithm-intro-3",
        title: "Mencari Nilai Terbesar",
        description: "Buatlah algoritma untuk mencari nilai terbesar dari tiga angka, yaitu 12, 25, dan 18.",
        expectedOutput: "Nilai terbesar: 25",
        starterCode: `a = 12
b = 25
c = 18

# TODO: Tentukan nilai terbesar

# TODO: Tampilkan hasil
`,
      },
      {
        id: "algorithm-intro-4",
        title: "Menghitung Total Belanja",
        description: "Buatlah algoritma untuk menghitung total harga dari dua barang seharga 15000 dan 25000.",
        expectedOutput: "Total belanja: 40000",
        starterCode: `harga1 = 15000
harga2 = 25000

# TODO: Hitung total belanja

# TODO: Tampilkan hasil
`,
      },
    ],
  },

  // =====================================================
  // 4. ALGORITMA - BUBBLE SORT
  // =====================================================
  {
    id: "bubble-sort-study-case",
    category: "algoritma",
    itemId: "bubble-sort",
    moduleLabel: "STUDI KASUS · MODUL ALGORITMA",
    title: "Bubble Sort",
    description: "Kerjakan soal dengan menerapkan algoritma Bubble Sort, lalu submit untuk melihat hasil. Setelah submit, jawaban tidak dapat diubah kembali.",
    language: "python",
    filename: "main.py",
    questions: [
      {
        id: "bubble-1",
        title: "Mengurutkan Data",
        description: "Buatlah program Bubble Sort untuk mengurutkan data [5, 3, 8, 1] dari nilai terkecil ke terbesar.",
        expectedOutput: "Hasil pengurutan: [1, 3, 5, 8]",
        starterCode: `data = [5, 3, 8, 1]

n = len(data)

# TODO: Buat perulangan Bubble Sort

# TODO: Bandingkan dan tukar elemen

print("Hasil pengurutan:", data)
`,
      },
      {
        id: "bubble-2",
        title: "Memahami Putaran Pertama",
        description: "Lakukan satu putaran pertama Bubble Sort pada data [5, 3, 8, 1]. Tampilkan kondisi data setelah putaran pertama selesai.",
        expectedOutput: "Setelah putaran pertama: [3, 5, 1, 8]",
        starterCode: `data = [5, 3, 8, 1]

n = len(data)

# TODO: Lakukan satu putaran perbandingan

print("Setelah putaran pertama:", data)
`,
      },
      {
        id: "bubble-3",
        title: "Pengurutan Descending",
        description: "Modifikasi Bubble Sort agar mengurutkan data [5, 3, 8, 1] dari nilai terbesar ke terkecil.",
        expectedOutput: "Hasil descending: [8, 5, 3, 1]",
        starterCode: `data = [5, 3, 8, 1]

n = len(data)

# TODO: Buat Bubble Sort descending

print("Hasil descending:", data)
`,
      },
      {
        id: "bubble-4",
        title: "Optimasi Bubble Sort",
        description: "Tambahkan variabel swapped agar algoritma dapat berhenti lebih awal ketika tidak ada pertukaran elemen. Uji menggunakan data [1, 3, 5, 8].",
        expectedOutput: "Data sudah terurut: [1, 3, 5, 8]",
        starterCode: `data = [1, 3, 5, 8]

n = len(data)

# TODO: Buat Bubble Sort dengan variabel swapped

print("Data sudah terurut:", data)
`,
      },
    ],
  },
];
