import type { PracticeLesson } from "@/types/practiceLesson";

export const practiceLessonData: PracticeLesson[] = [
  // =====================================================
  // 1. PEMROGRAMAN - PYTHON
  // =====================================================
  {
    id: "aritmatika",
    category: "pemrograman",
    parentId: "python",
    title: "Arithmetic Operations",
    sections: [
      {
        id: "a",
        label: "Apa itu Aritmatika",
        heading: "Apa itu Operasi Aritmatika di Python?",
        markdown: `
Operasi aritmatika adalah perhitungan matematika dasar seperti tambah, kurang, kali, dan bagi. Di Python, kamu cukup menuliskannya, lalu komputer menghitungnya dalam sekejap, seperti kalkulator yang bisa kamu program.

> **Tahukah Kamu?**
>
> Game yang kamu mainkan menghitung skor, nyawa, dan posisi karakter dengan operasi yang sama persis seperti ini!

\`\`\`python
umur = int(input("Masukkan umur: "))
tinggi = float(input("Masukkan tinggi badan (m): "))
\`\`\`
        `,
      },
      {
        id: "b",
        label: "Int dan Float",
        heading: "Tipe Data Numerik: Int dan Float",
        markdown: `
Python memiliki dua tipe data numerik, yaitu:

- **int:** bilangan bulat, contoh 10, -3, 2026.
- **float:** bilangan desimal, contoh 3.14, -0.5, 162.5.

\`\`\`python
umur = 15
tinggi = 162.5

print(type(umur))
print(type(tinggi))
\`\`\`

> **Tahukah Kamu?**
>
> Hasil operasi yang melibatkan float dapat menghasilkan nilai float, misalnya 2 + 1.5 menjadi 3.5.
        `,
      },
      {
        id: "c",
        label: "Input Pengguna",
        heading: "Membaca Input dari Pengguna",
        markdown: `
Fungsi \`input()\` selalu mengembalikan teks (string). Agar bisa dihitung, ubah terlebih dahulu menggunakan \`int()\` atau \`float()\`.

\`\`\`python
angka = int(input("Masukkan angka: "))
print(angka * 2)
\`\`\`

> **Awas!**
>
> Tanpa int(), "5" + "3" menghasilkan "53", bukan 8.
        `,
      },
      {
        id: "d",
        label: "Operator Dasar",
        heading: "Operator Aritmatika Dasar",
        markdown: `
| Simbol | Nama | Contoh |
|---|---|---|
| + | Penjumlahan | 17 + 5 |
| - | Pengurangan | 17 - 5 |
| * | Perkalian | 17 * 5 |
| / | Pembagian | 17 / 5 |
| % | Modulo | 17 % 5 |

> **Tahukah Kamu?**
>
> Operator % sering dipakai untuk mengecek bilangan genap atau ganjil. Contohnya, n % 2 == 0 berarti genap.
        `,
      },
      {
        id: "e",
        label: "Rata-rata",
        heading: "Menghitung Nilai Rata-rata",
        markdown: `
Untuk menghitung rata-rata, jumlahkan semua nilai terlebih dahulu, kemudian bagi dengan jumlah data.

\`\`\`python
nilai1 = 80
nilai2 = 90
nilai3 = 85

total = nilai1 + nilai2 + nilai3
rata = total / 3

print(rata) # 85.0
\`\`\`
        `,
      },
      {
        id: "f",
        label: "Fungsi dan Input",
        heading: "Fungsi untuk Perhitungan dan Input",
        markdown: `
Agar rumus bisa dipakai berulang, bungkus dalam fungsi menggunakan \`def\`, lalu gabungkan dengan input pengguna.

\`\`\`python
def rata_rata(a, b, c):
    return (a + b + c) / 3

a = float(input("Nilai 1: "))
b = float(input("Nilai 2: "))
c = float(input("Nilai 3: "))

print("Rata-rata:", rata_rata(a, b, c))
\`\`\`

> **Tips!**
>
> Memisahkan perhitungan ke dalam fungsi membuat kode lebih rapi, mudah digunakan kembali, dan mudah diperbaiki.
        `,
      },
      {
        id: "g",
        label: "Studi Kasus",
        heading: "Contoh Studi Kasus: Persegi Panjang",
        markdown: `
Hitung luas dan keliling persegi panjang dari panjang dan lebar.

\`\`\`python
panjang = 8
lebar = 5

luas = panjang * lebar
keliling = 2 * (panjang + lebar)

print("Luas:", luas)
print("Keliling:", keliling)
\`\`\`
        `,
      },
      {
        id: "h",
        label: "Kesimpulan",
        heading: "Kesimpulan Penting",
        markdown: `
- Operator aritmatika dasar di Python: + (tambah), - (kurang), * (kali), / (bagi), dan % (sisa bagi).
- int untuk bilangan bulat, float untuk bilangan desimal.
- input() selalu menghasilkan teks sehingga perlu diubah dengan int() atau float() sebelum dihitung.
- Rata-rata dihitung dengan menjumlahkan semua nilai lalu membaginya dengan banyaknya nilai.
- Fungsi (def) membuat rumus bisa dipakai berulang dan kode lebih rapi.

## Renungkan

1. Apa yang terjadi jika "5" + "3" dijumlahkan tanpa int()? Mengapa hasilnya begitu?
2. Kapan kamu memakai int dan kapan memakai float? Beri contoh dari kehidupan sehari-hari.
3. Bagaimana operator % membantu mengecek bilangan genap atau ganjil?
4. Bagian program mana yang bisa kamu bungkus dalam fungsi agar tidak ditulis berulang?
        `,
        nextAction: {
          label: "Lanjut Studi Kasus",
          href: "/practice/pemrograman/python/study-case",
        },
      },
    ],
  },

  // =====================================================
  // 2. PEMROGRAMAN - JAVASCRIPT
  // =====================================================
  {
    id: "dasar-javascript",
    category: "pemrograman",
    parentId: "javascript",
    title: "Dasar JavaScript",
    sections: [
      {
        id: "a",
        label: "Apa itu JavaScript",
        heading: "Mengenal JavaScript",
        markdown: `
JavaScript adalah bahasa pemrograman yang digunakan untuk membuat halaman web menjadi interaktif. Dengan JavaScript, halaman web tidak hanya menampilkan informasi, tetapi juga dapat merespons tindakan pengguna.

JavaScript dapat digunakan untuk menangani klik tombol, memvalidasi formulir, mengubah konten halaman, dan membuat berbagai interaksi lainnya.

> **Tahukah Kamu?**
>
> Ketika kamu mengklik tombol yang membuat menu muncul atau menutup pada sebuah website, JavaScript dapat digunakan untuk mengatur interaksi tersebut!
        `,
      },
      {
        id: "b",
        label: "Variabel",
        heading: "Mengenal Variabel pada JavaScript",
        markdown: `
Variabel digunakan untuk menyimpan data yang nantinya dapat digunakan kembali dalam program.

JavaScript menyediakan tiga cara deklarasi variabel:

- **let:** digunakan untuk variabel yang nilainya dapat diubah.
- **const:** digunakan untuk variabel yang tidak dapat diberi nilai ulang.
- **var:** cara deklarasi variabel yang lebih lama dan umumnya tidak digunakan pada kode modern.

\`\`\`javascript
let nama = "Annisa";
let umur = 20;

const universitas = "UPI";

console.log(nama);
console.log(umur);
console.log(universitas);
\`\`\`

> **Tips!**
>
> Gunakan const ketika nilai variabel tidak perlu diganti. Gunakan let ketika nilainya memang perlu diperbarui.
        `,
      },
      {
        id: "c",
        label: "Tipe Data",
        heading: "Mengenal Tipe Data JavaScript",
        markdown: `
JavaScript memiliki beberapa tipe data yang digunakan untuk menyimpan informasi.

- **String:** data berbentuk teks, contoh "Kabiru".
- **Number:** data berupa angka, contoh 10 dan 3.14.
- **Boolean:** data yang hanya memiliki nilai true atau false.
- **Undefined:** variabel yang sudah dideklarasikan tetapi belum memiliki nilai.
- **Null:** menunjukkan bahwa suatu variabel sengaja diberikan nilai kosong.

\`\`\`javascript
let nama = "Kabiru";
let umur = 20;
let aktif = true;
let alamat;
let nilai = null;

console.log(typeof nama);
console.log(typeof umur);
console.log(typeof aktif);
console.log(typeof alamat);
\`\`\`

> **Awas!**
>
> String "20" dan Number 20 merupakan dua tipe data yang berbeda meskipun tampilannya sama.
        `,
      },
      {
        id: "d",
        label: "Operator Dasar",
        heading: "Operator pada JavaScript",
        markdown: `
Operator digunakan untuk melakukan operasi terhadap nilai atau variabel.

| Operator | Fungsi | Contoh |
|---|---|---|
| + | Penjumlahan | 10 + 5 |
| - | Pengurangan | 10 - 5 |
| * | Perkalian | 10 * 5 |
| / | Pembagian | 10 / 5 |
| % | Sisa bagi | 10 % 3 |
| === | Perbandingan nilai dan tipe | 10 === 10 |

\`\`\`javascript
let angka1 = 10;
let angka2 = 5;

console.log(angka1 + angka2);
console.log(angka1 - angka2);
console.log(angka1 * angka2);
console.log(angka1 / angka2);
\`\`\`
        `,
      },
      {
        id: "e",
        label: "Menampilkan Output",
        heading: "Menampilkan Output pada JavaScript",
        markdown: `
Untuk menampilkan hasil program, JavaScript menyediakan beberapa cara. Salah satu cara yang sering digunakan adalah \`console.log()\`.

Selain itu, JavaScript juga menyediakan \`alert()\` untuk menampilkan pesan dalam kotak dialog dan \`prompt()\` untuk menerima masukan dari pengguna melalui browser.

\`\`\`javascript
let nama = prompt("Masukkan nama kamu:");

alert("Halo, " + nama);

console.log("Selamat belajar JavaScript!");
\`\`\`

> **Tahukah Kamu?**
>
> console.log() sering digunakan oleh programmer untuk memeriksa nilai variabel ketika sedang mencari kesalahan pada program.
        `,
      },
      {
        id: "f",
        label: "Kesimpulan",
        heading: "Kesimpulan Dasar JavaScript",
        markdown: `
- JavaScript digunakan untuk membuat halaman web menjadi interaktif.
- Variabel dapat dideklarasikan menggunakan let, const, dan var.
- JavaScript memiliki tipe data seperti string, number, boolean, undefined, dan null.
- Operator digunakan untuk melakukan operasi matematika maupun perbandingan.
- console.log(), alert(), dan prompt() dapat digunakan untuk berinteraksi dengan pengguna.

## Renungkan

1. Apa perbedaan let dan const?
2. Mengapa "20" dan 20 merupakan tipe data yang berbeda?
3. Apa fungsi console.log() dalam proses pengembangan program?
4. Kapan kamu menggunakan alert() dan prompt()?
        `,
        nextAction: {
          label: "Lanjut Studi Kasus",
          href: "/practice/pemrograman/javascript/study-case",
        },
      },
    ],
  },

  // =====================================================
  // 3. ALGORITMA - PENGENALAN ALGORITMA
  // =====================================================
  {
    id: "pengenalan-algoritma",
    category: "algoritma",
    parentId: "pengenalan-algoritma",
    title: "Pengenalan Algoritma",
    sections: [
      {
        id: "a",
        label: "Apa itu Algoritma",
        heading: "Mengenal Algoritma",
        markdown: `
Algoritma adalah serangkaian langkah yang disusun secara logis dan sistematis untuk menyelesaikan suatu permasalahan.

Dalam pemrograman, algoritma digunakan sebagai panduan sebelum seseorang menuliskan instruksi ke dalam bahasa pemrograman.

> **Tahukah Kamu?**
>
> Aktivitas sehari-hari seperti membuat mi instan juga menggunakan konsep algoritma karena memiliki urutan langkah yang harus dilakukan.
        `,
      },
      {
        id: "b",
        label: "Tujuan Algoritma",
        heading: "Mengapa Algoritma Penting?",
        markdown: `
Algoritma membantu seseorang memahami permasalahan dan menentukan langkah penyelesaian sebelum membuat program.

Beberapa tujuan penggunaan algoritma adalah:

- Membantu menyelesaikan masalah secara sistematis.
- Mengurangi kesalahan dalam proses penyelesaian masalah.
- Mempermudah proses pembuatan program.
- Membuat langkah penyelesaian lebih mudah dipahami.
- Membantu menemukan solusi yang lebih efektif.

> **Tips!**
>
> Sebelum menulis kode program, susun terlebih dahulu langkah-langkah penyelesaian masalah agar proses pemrograman lebih terarah.
        `,
      },
      {
        id: "c",
        label: "Ciri-ciri Algoritma",
        heading: "Karakteristik Algoritma",
        markdown: `
Sebuah algoritma yang baik memiliki beberapa karakteristik berikut:

1. **Input:** memiliki masukan yang dapat digunakan dalam proses penyelesaian.
2. **Output:** menghasilkan keluaran atau solusi.
3. **Definiteness:** setiap langkah harus jelas dan tidak menimbulkan makna ganda.
4. **Finiteness:** memiliki akhir setelah sejumlah langkah tertentu.
5. **Effectiveness:** setiap langkah dapat dilaksanakan dan memiliki tujuan yang jelas.

Karakteristik tersebut membantu memastikan bahwa algoritma dapat dipahami dan dijalankan dengan benar.

> **Tahukah Kamu?**
>
> Algoritma harus memiliki akhir. Langkah penyelesaian yang berjalan tanpa henti tidak memenuhi karakteristik finiteness.
        `,
      },
      {
        id: "d",
        label: "Contoh Algoritma",
        heading: "Contoh Algoritma dalam Kehidupan Sehari-hari",
        markdown: `
Contoh permasalahan sederhana adalah menghitung luas persegi panjang.

Diketahui panjang dan lebar, kemudian luas dihitung dengan mengalikan kedua nilai tersebut.

Langkah penyelesaiannya:

1. Mulai.
2. Masukkan nilai panjang.
3. Masukkan nilai lebar.
4. Hitung luas dengan mengalikan panjang dan lebar.
5. Tampilkan hasil luas.
6. Selesai.

Berikut representasi sederhana algoritmanya:

\`\`\`
MULAI
  INPUT panjang
  INPUT lebar
  luas = panjang * lebar
  OUTPUT luas
SELESAI
\`\`\`

> **Tips!**
>
> Gunakan nama variabel yang jelas agar setiap langkah algoritma lebih mudah dipahami.
        `,
      },
      {
        id: "e",
        label: "Kesimpulan",
        heading: "Kesimpulan Pengenalan Algoritma",
        markdown: `
- Algoritma merupakan urutan langkah logis dan sistematis untuk menyelesaikan masalah.
- Algoritma membantu merancang solusi sebelum program dibuat.
- Algoritma memiliki karakteristik input, output, definiteness, finiteness, dan effectiveness.
- Algoritma dapat dituliskan dalam bentuk langkah-langkah sederhana atau pseudocode.

## Renungkan

1. Apa yang dimaksud dengan algoritma?
2. Mengapa langkah-langkah algoritma harus disusun secara berurutan?
3. Apa perbedaan input dan output?
4. Berikan contoh algoritma sederhana dalam kehidupan sehari-hari.
        `,
        nextAction: {
          label: "Lanjut Studi Kasus",
          href: "/practice/algoritma/pengenalan-algoritma/study-case",
        },
      },
    ],
  },

  // =====================================================
  // 4. ALGORITMA - BUBBLE SORT
  // =====================================================
  {
    id: "bubble-sort",
    category: "algoritma",
    parentId: "bubble-sort",
    title: "Bubble Sort",
    sections: [
      {
        id: "a",
        label: "Apa itu Bubble Sort",
        heading: "Mengenal Bubble Sort",
        markdown: `
Bubble Sort adalah algoritma pengurutan yang membandingkan dua elemen bersebelahan dan menukarnya apabila urutannya belum sesuai.

Proses perbandingan tersebut dilakukan secara berulang hingga seluruh elemen berada dalam urutan yang diinginkan.

> **Tahukah Kamu?**
>
> Nama Bubble Sort berasal dari cara elemen yang lebih besar atau lebih kecil bergerak secara bertahap menuju posisi yang sesuai, seperti gelembung yang bergerak ke permukaan air.
        `,
      },
      {
        id: "b",
        label: "Cara Kerja",
        heading: "Bagaimana Bubble Sort Bekerja?",
        markdown: `
Bubble Sort bekerja dengan membandingkan dua elemen yang berdekatan.

Jika elemen pertama lebih besar daripada elemen kedua, kedua elemen tersebut akan ditukar. Proses ini dilanjutkan sampai seluruh elemen diperiksa.

Contohnya terdapat data:

\`\`\`
[5, 3, 8, 1]
\`\`\`

Pada perbandingan pertama, angka 5 dibandingkan dengan 3. Karena 5 lebih besar dari 3, keduanya ditukar.

> **Tips!**
>
> Perhatikan dua elemen yang bersebelahan setiap kali melakukan perbandingan agar proses pengurutan lebih mudah dipahami.
        `,
      },
      {
        id: "c",
        label: "Contoh Langkah",
        heading: "Simulasi Langkah Bubble Sort",
        markdown: `
Misalnya terdapat data [5, 3, 8, 1]. Proses pengurutan secara ascending dilakukan sebagai berikut.

**Putaran pertama:**

1. Bandingkan 5 dan 3, tukar menjadi [3, 5, 8, 1].
2. Bandingkan 5 dan 8, tidak perlu ditukar.
3. Bandingkan 8 dan 1, tukar menjadi [3, 5, 1, 8].

**Putaran berikutnya:**

1. Bandingkan 3 dan 5, tidak perlu ditukar.
2. Bandingkan 5 dan 1, tukar menjadi [3, 1, 5, 8].
3. Bandingkan 5 dan 8, tidak perlu ditukar.

Proses dilanjutkan sampai data menjadi:

\`\`\`
[1, 3, 5, 8]
\`\`\`

> **Tahukah Kamu?**
>
> Setiap putaran Bubble Sort membantu menempatkan satu elemen terbesar pada posisi akhirnya untuk pengurutan ascending.
        `,
      },
      {
        id: "d",
        label: "Pseudocode",
        heading: "Pseudocode Bubble Sort",
        markdown: `
Pseudocode digunakan untuk menggambarkan alur algoritma menggunakan instruksi sederhana tanpa terikat pada aturan bahasa pemrograman tertentu.

Berikut pseudocode Bubble Sort:

\`\`\`
MULAI
  UNTUK i dari 0 sampai n - 2
    UNTUK j dari 0 sampai n - i - 2
      JIKA data[j] > data[j + 1]
        TUKAR data[j] dengan data[j + 1]
      AKHIR JIKA
    AKHIR UNTUK
  AKHIR UNTUK
  TAMPILKAN data
SELESAI
\`\`\`

> **Tips!**
>
> Pseudocode tidak harus mengikuti aturan sintaks bahasa pemrograman tertentu. Utamakan kejelasan urutan langkahnya.
        `,
      },
      {
        id: "e",
        label: "Memahami Algoritma",
        heading: "Memahami Proses Bubble Sort",
        markdown: `
Beberapa bagian penting dalam algoritma Bubble Sort adalah:

- **Perulangan luar:** mengatur jumlah putaran proses pengurutan.
- **Perulangan dalam:** membandingkan elemen-elemen yang bersebelahan.
- **Kondisi:** menentukan apakah dua elemen harus ditukar.
- **Pertukaran:** mengubah posisi elemen yang belum sesuai urutannya.

> **Tahukah Kamu?**
>
> Pada setiap putaran Bubble Sort, elemen terbesar dari bagian yang belum terurut akan berpindah ke posisi paling akhir bagian tersebut.
        `,
      },
      {
        id: "f",
        label: "Optimasi",
        heading: "Optimasi Bubble Sort",
        markdown: `
Bubble Sort dapat dioptimalkan dengan menggunakan sebuah penanda untuk mengetahui apakah pada suatu putaran terjadi pertukaran elemen.

Jika tidak ada pertukaran sama sekali, berarti data sudah terurut dan proses dapat dihentikan lebih awal.

\`\`\`
MULAI
  UNTUK setiap putaran
    swapped = FALSE

    UNTUK setiap pasangan elemen
      JIKA elemen pertama > elemen kedua
        TUKAR kedua elemen
        swapped = TRUE
      AKHIR JIKA
    AKHIR UNTUK

    JIKA swapped = FALSE
      BERHENTI
    AKHIR JIKA
  AKHIR UNTUK
SELESAI
\`\`\`

> **Tips!**
>
> Gunakan variabel swapped untuk mengetahui apakah masih ada elemen yang perlu ditukar. Jika tidak ada pertukaran, proses dapat dihentikan lebih awal.
        `,
      },
      {
        id: "g",
        label: "Kecepatan",
        heading: "Kompleksitas Waktu Bubble Sort",
        markdown: `
Kompleksitas waktu digunakan untuk menggambarkan bagaimana jumlah operasi algoritma bertambah ketika ukuran data semakin besar.

Bubble Sort memiliki kompleksitas waktu berikut:

| Kondisi | Kompleksitas |
|---|---|
| Best Case (sudah terurut, dengan optimasi) | O(n) |
| Average Case | O(n²) |
| Worst Case | O(n²) |

Bubble Sort cocok digunakan untuk memahami konsep pengurutan, tetapi kurang efisien untuk mengurutkan data dalam jumlah besar.

> **Tahukah Kamu?**
>
> Notasi O(n²) menunjukkan bahwa jumlah operasi dapat bertambah jauh lebih cepat ketika ukuran data semakin besar.
        `,
      },
      {
        id: "h",
        label: "Kesimpulan",
        heading: "Kesimpulan Bubble Sort",
        markdown: `
- Bubble Sort merupakan algoritma pengurutan berdasarkan perbandingan elemen bersebelahan.
- Pertukaran dilakukan ketika dua elemen belum sesuai urutan.
- Proses pengurutan dilakukan melalui beberapa putaran.
- Optimasi dapat dilakukan dengan menghentikan proses ketika tidak ada pertukaran.
- Kompleksitas waktu rata-rata dan terburuk adalah O(n²).

## Renungkan

1. Bagaimana cara Bubble Sort mengurutkan data?
2. Mengapa elemen terbesar dapat berpindah ke posisi akhir pada setiap putaran?
3. Apa fungsi variabel swapped dalam optimasi Bubble Sort?
4. Mengapa Bubble Sort kurang efisien untuk data dalam jumlah besar?
        `,
        nextAction: {
          label: "Lanjut Studi Kasus",
          href: "/practice/algoritma/bubble-sort/study-case",
        },
      },
    ],
  },
];
