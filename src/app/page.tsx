"use client";

import { useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Breadcrumbs } from "@/components/ui/BreadCrumbs";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Checkbox } from "@/components/ui/Checkbox";
import { DataTable, DataTableColumn } from "@/components/ui/DataTable";
import Dialog from "@/components/ui/Dialog";
import { InputField } from "@/components/ui/InputField";
import { LessonButton } from "@/components/ui/LessonButton";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { ProgressTracker } from "@/components/ui/ProgressTracker";
import { RadioButton } from "@/components/ui/RadioButton";
import { SelectField } from "@/components/ui/SelectField";
import { Stepper } from "@/components/ui/Stepper";
import { SwitchButton } from "@/components/ui/SwitchButton";
import Tooltip from "@/components/ui/ToolTip";
import { ArrowRight, Search, House, BookOpen, Code2, ChevronDown, TrendingUp, Megaphone } from "lucide-react";
import Image from "next/image";
import DialogConfirmation from "@/components/ui/DialogConfirmation";
import Link from "next/link";

import { AIAgent } from "@/components/ai/AiAgent";
import { MOCK_QUESTION, getMockStatus, mockRequestHint } from "@/data/aiAgentMock";

const options = [
  { label: "Select Option 1", value: "option-1" },
  { label: "Select Option 2", value: "option-2" },
  { label: "Select Option 3", value: "option-3" },
];

interface Material {
  name: string;
  category: string;
  level: string;
  duration: string;
  status: string;
}

const materials: Material[] = [
  {
    name: "Pengenalan Algoritma",
    category: "Algoritma",
    level: "Pemula",
    duration: "15 menit",
    status: "Selesai",
  },
  {
    name: "Struktur Percabangan",
    category: "Algoritma",
    level: "Menengah",
    duration: "20 menit",
    status: "Belum selesai",
  },
  {
    name: "Variabel dan Tipe Data",
    category: "Bahasa Pemrograman",
    level: "Pemula",
    duration: "10 menit",
    status: "Selesai",
  },
];

const columns: DataTableColumn<Material>[] = [
  {
    key: "name",
    header: "Nama Materi",
    rowHeader: true,
    width: "30%",
  },
  {
    key: "category",
    header: "Kategori",
  },
  {
    key: "level",
    header: "Tingkat",
  },
  {
    key: "duration",
    header: "Durasi",
  },
  {
    key: "status",
    header: "Status",
  },
];

export default function LandingPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");

  const [isAgentOpen, setIsAgentOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [wrongAttempts] = useState(0);
  const [isSolved] = useState(false);
  const [isSubmitting] = useState(false);

  const handleConfirm = () => {
    console.log("Input:", input);
    setIsOpen(false);
  };

  const handleDelete = () => {
    // Jalankan proses penghapusan di sini.
    console.log("Materi dihapus");
    setIsOpen(false);
  };

  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");

  // Membuka dialog konfirmasi.
  const handleOpenDialog = () => {
    setMessage("");
    setIsOpen(true);
  };

  // Membatalkan dan menutup dialog.
  const handleCloseDialog = () => {
    if (isSaving) return;

    setIsOpen(false);
  };

  // Menjalankan proses ketika tombol Simpan ditekan.
  const handleSubmit = async () => {
    if (isSaving) return;

    setIsSaving(true);
    setMessage("");

    try {
      // Simulasi proses penyimpanan selama 1 detik.
      // Ganti bagian ini dengan request API sebenarnya.
      await new Promise((resolve) => setTimeout(resolve, 1000));

      setMessage("Perubahan berhasil disimpan.");
      setIsOpen(false);
    } catch {
      setMessage("Gagal menyimpan perubahan. Silakan coba lagi.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col flex-1 p-20 gap-8 bg-zinc-50 font-sans relative min-h-screen">
      <Link href="/dashboard" className="inline-flex items-center justify-center rounded-lg bg-[#277BC0] px-6 py-3 font-medium text-white transition-colors hover:bg-[#2370AF]">
        Masuk ke Halaman Learner
      </Link>

      <p className="text-display-1 text-primary-default">halo dunia</p>
      
      <div className="flex gap-4">
        <Button variant="primary" rightIcon={<ArrowRight size={16} />}>
          Lanjutkan
        </Button>
        <Button variant="success" rightIcon={<ArrowRight size={16} />}>
          Lanjutkan
        </Button>
        <Button variant="warning" rightIcon={<ArrowRight size={16} />}>
          Lanjutkan
        </Button>
        <Button variant="error" rightIcon={<ArrowRight size={16} />}>
          Lanjutkan
        </Button>
        <Button variant="success-outline" rightIcon={<ArrowRight size={16} />}>
          Lanjutkan
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <Checkbox variant="primary" size="sm" aria-label="Small checkbox" defaultChecked />
        <Checkbox variant="success" size="sm" aria-label="Medium checkbox" />
        <Checkbox variant="error" size="lg" aria-label="Small checkbox" />
      </div>
      <div className="flex items-center gap-4">
        <RadioButton name="primary" value="1" variant="primary" size="md" />
        <RadioButton name="success" value="1" variant="success" size="md" />
        <RadioButton name="error" value="1" variant="error" size="md" />
        <RadioButton name="warning" value="1" variant="warning" size="md" />
        <RadioButton name="disabled" value="1" variant="disabled" size="md" />
      </div>

      <Card padding={24} color="#F0F1F3" border={true} shadow>
        <h2 className="text-heading font-semibold">Studi Kasus</h2>
        <p className="mt-2 text-paragraph">Selesaikan studi kasus setelah mempelajari materi.</p>
      </Card>

      <InputField requiredMark label="Cari materi" placeholder="Cari..." icon={<Search size={18} />} iconPosition="left" />
      <InputField label="Nama materi" state="error" defaultValue="$#@!" errorMessage="Error message" />
      <InputField label="Nama materi" state="disabled" placeholder="Input tidak tersedia" />

      <SelectField label="SelectTextField" requiredMark placeholder="Select Text" groupLabel="LabelTextField" options={options} />

      <SelectField label="Kategori Materi" placeholder="Pilihan tidak tersedia" options={options} disabled />

      <SelectField label="Ukuran kecil" options={options} selectSize="sm" />
      <SelectField label="Ukuran sedang" options={options} selectSize="md" />
      <SelectField label="Ukuran besar" options={options} selectSize="lg" />

      <div className="flex items-center gap-4">
        <SwitchButton size="sm" variant="basic" aria-label="Switch basic" />
        <SwitchButton size="md" variant="primary" defaultChecked aria-label="Switch primary" />
        <SwitchButton size="lg" variant="success" defaultChecked aria-label="Switch success" />
      </div>
      
      <div className="flex flex-col gap-6">
        <ProgressBar variant="primary" value={80} detail="4/6" />
        <ProgressBar variant="success" size="md" value={60} detail="3/5" />
        <ProgressBar variant="error" size="lg" value={40} detail="2/5" />
        <ProgressBar loading size="lg" />
        <ProgressBar variant="skeleton" size="lg" />
      </div>

      <Breadcrumbs items={[{ label: "First Item", href: "/first" }, { label: "Second Item", href: "/second" }, { label: "Third Item" }]} />
      <Breadcrumbs
        showIcons
        items={[
          { label: "Beranda", href: "/", icon: House },
          { label: "Practice", href: "/practice", icon: BookOpen },
          { label: "Algoritma", icon: Code2 },
        ]}
      />
      <Breadcrumbs
        withBackground
        highlightCurrentBackground
        background="white"
        currentBackground="gray-200"
        items={[{ label: "Beranda", href: "/" }, { label: "Practice", href: "/practice" }, { label: "Algoritma" }]}
      />

      <div className="flex flex-wrap items-center gap-3">
        <ProgressTracker value={0} variant="pie" />
        <ProgressTracker value={25} variant="pie" />
        <ProgressTracker value={50} variant="pie" />
        <ProgressTracker value={75} variant="pie" />
        <ProgressTracker value={100} variant="pie" />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <ProgressTracker size={120} ringWidth={12} value={0} variant="donut" />
        <ProgressTracker value={25} variant="donut" />
        <ProgressTracker value={50} variant="donut" />
        <ProgressTracker value={75} variant="donut" />
        <ProgressTracker value={100} variant="donut" />
      </div>

      <DataTable columns={columns} data={materials} caption="Daftar materi pembelajaran" borderRadius="lg" />

      <DataTable
        columns={columns}
        data={materials}
        caption="Daftar materi pembelajaran"
        borderRadius="lg"
        headingBackground="var(--color-primary-default)"
        headingTextColor="#FFFFFF"
        rowBackground="var(--color-white)"
        borderColor="var(--color-neutral-100)"
        headerIcon={ChevronDown}
        // showHeaderIcons={false}
      />

      <div className="mx-auto w-full max-w-210 p-8">
        <Stepper totalSteps={10} />
      </div>

      <Stepper totalSteps={5} defaultValue={2} activeColor="#277BC0" inactiveColor="#E5E5E5" navSize={24} trackHeight={8} trackGap={12} navGap={20} trackRadius="9999px" />

      <div className="flex flex-wrap items-center gap-3">
        {/* Solid */}
        <Badge color="primary">Primary</Badge>
        <Badge color="accent">Accent</Badge>
        <Badge color="success">Success</Badge>
        <Badge color="error">Error</Badge>
        <Badge color="warning">Warning</Badge>
        <Badge color="disabled">Disabled</Badge>

        {/* Outline */}
        <Badge size="md" color="primary-outline">
          Primary
        </Badge>
        <Badge size="lg" color="accent-outline">
          Accent
        </Badge>
        <Badge size="lg" color="success-outline">
          Success
        </Badge>
        <Badge size="lg" color="error-outline">
          Error
        </Badge>
        <Badge size="lg" color="warning-outline">
          Warning
        </Badge>
        <Badge size="lg" color="disabled-outline">
          Disabled
        </Badge>
      </div>

      <div className="inline-flex flex-col gap-8  p-5">
        <Alert variant="success" title="Lorem ipsum" description="lorem ipsum" />
        <Alert variant="fail" title="Lorem ipsum" description="lorem ipsum" />
        <Alert variant="warning" title="Lorem ipsum" description="lorem ipsum" />
        <Alert variant="help" title="Lorem ipsum" description="lorem ipsum" />
        
        <Alert
          variant="success"
          title="Materi berhasil disimpan"
          description="Perubahan Anda sudah tersimpan."
          width="320px"
          minHeight="80px"
          backgroundColor="#E6F8F2"
          textColor="#008559"
          borderColor="#008559"
          borderRadius="16px"
          padding="16px"
          gap="12px"
          iconSize={28}
          titleSize={14}
          descriptionSize={12}
        />
      </div>

      <div className="flex flex-wrap items-center gap-12 p-6">
        <LessonButton status="done" ariaLabel="Pelajaran 1 selesai" onClick={() => console.log("Buka pelajaran 1")} />
        <LessonButton status="current" number={0} ariaLabel="Pelajaran 2, saat ini" onClick={() => console.log("Buka pelajaran 2")} />
        <LessonButton status="locked" ariaLabel="Pelajaran 3 terkunci" />
        <LessonButton status="skeleton" />
      </div>

      <div className="flex gap-4">
        <Tooltip content="Tooltips">
          <button className="rounded-lg bg-primary-default px-4 py-2 text-white">Hover saya</button>
        </Tooltip>
        <Tooltip content="Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua." placement="top" theme="default" size="big">
          <button className="rounded-lg bg-primary-default px-4 py-2 text-white">Informasi</button>
        </Tooltip>
        <Tooltip content="Keterangan tambahan untuk elemen ini." placement="bottom" theme="light" size="small">
          <button className="rounded-lg border border-primary-default px-4 py-2 text-primary-default">Lihat keterangan</button>
        </Tooltip>
      </div>

      <button type="button" onClick={() => setIsOpen(true)} className="w-100 rounded-lg bg-primary-default px-4 py-2 text-white">
        Buka Dialog
      </button>

      {/* <Dialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        onConfirm={handleConfirm}
        title="Lorem Ipsum"
        description="lorem ipsum lorem ipsum lorem ipsum lorem ipsum lorem ipsum lorem ipsum lorem ipsum lorem ipsum"
        showInput
        inputPlaceholder="Input Text"
        inputValue={input}
        onInputChange={setInput}
        cancelText="Batal"
        confirmText="Ya"
      /> */}

      <button onClick={() => setIsOpen(true)} className="bg-primary-default text-white">
        Hapus Materi
      </button>

      {/* <DialogConfirmation
        open={isOpen}
        onClose={() => setIsOpen(false)}
        onConfirm={handleDelete}
        title="Hapus Materi?"
        description="Apakah kamu yakin ingin menghapus materi ini?"
        cancelText="Batal"
        confirmText="Ya"
      /> */}

      {/* <DialogConfirmation
        open={isOpen}
        onClose={() => setIsOpen(false)}
        onConfirm={() => setIsOpen(false)}
        title="Jawaban Berhasil Dikirim"
        description="Jawabanmu sudah tersimpan. Kamu dapat melanjutkan ke tahap berikutnya."
        showCancelButton={false}
        confirmText="Mengerti"
      /> */}

      {/* <DialogConfirmation
        open={isOpen}
        onClose={() => setIsOpen(false)}
        onConfirm={handleDelete}
        title="Hapus Studi Kasus?"
        description="Tindakan ini akan menghapus studi kasus yang dipilih."
        variant="danger"
        cancelText="Jangan Hapus"
        confirmText="Hapus"
      /> */}

      <div className="mx-auto max-w-xl rounded-xl bg-white p-6 shadow-sm">
        <h1 className="mb-2 text-xl font-semibold text-zinc-700">Demo Dialog Confirmation</h1>
        <p className="mb-6 text-sm text-gray-500">Contoh penggunaan dialog konfirmasi untuk menyimpan perubahan.</p>
        <button type="button" onClick={handleOpenDialog} className="rounded-lg bg-primary-default px-5 py-3 text-sm font-semibold text-white transition-colors hover:opacity-90">
          Simpan Perubahan
        </button>

        {message && (
          <p role="status" className="mt-4 text-sm text-gray-700">
            {message}
          </p>
        )}
      </div>

      <DialogConfirmation
        open={isOpen}
        onClose={handleCloseDialog}
        onConfirm={handleSubmit}
        title="Simpan Perubahan?"
        description="Perubahan akan disimpan ke sistem."
        cancelText="Batal"
        confirmText="Simpan"
        isLoading={isSaving}
      />

      {isExpanded && isAgentOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm transition-opacity"
          onClick={() => setIsExpanded(false)}
        />
      )}

      <div
        className={`fixed z-50 transition-all duration-300 ease-in-out ${
          isExpanded
            ? "inset-0 flex items-center justify-center p-4 sm:p-6"
            : `bottom-[110px] left-8 origin-bottom-left ${
                isAgentOpen
                  ? "translate-y-0 scale-100 opacity-100"
                  : "pointer-events-none translate-y-4 scale-95 opacity-0"
              }`
        }`}
      >
        <div
          className={`rounded-2xl shadow-2xl transition-all duration-300 ${
            isExpanded
              ? "h-[90vh] w-full max-w-5xl"
              : "h-[500px] max-h-[calc(100vh-140px)] w-[300px]"
          }`}
        >
          <AIAgent
            questionId={MOCK_QUESTION.questionId}
            questionType={MOCK_QUESTION.questionType}
            questionContext={MOCK_QUESTION.questionContext}
            status={getMockStatus(wrongAttempts, isSolved)}
            isSubmitting={isSubmitting}
            onRequestHint={mockRequestHint}
            isOpen={isAgentOpen}
            onClose={() => {
              setIsAgentOpen(false);
              setIsExpanded(false);
            }}
            isExpanded={isExpanded}
            onToggleExpand={() => setIsExpanded((prev) => !prev)}
          />
        </div>
      </div>

      <div className="fixed bottom-4 left-8 z-50">
        <button
          type="button"
          onClick={() => setIsAgentOpen((prev) => !prev)}
          aria-label={isAgentOpen ? "Tutup asisten AI" : "Buka asisten AI"}
          className="rounded-full shadow-lg transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-active"
        >
          <Image
            src="/icons/Kabi.svg"
            alt=""
            width={80}
            height={80}
            className="shrink-0"
          />
        </button>
      </div>
      <section id="fitur">
        <div className="flex flex-col gap-24 sm:gap-32">
          {/* Row 1: Image Left, Text Right */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-16 items-center">
            <div className="md:col-span-7 relative">
              {/* Yellow decorative blob */}
              <div className="absolute -bottom-6 -left-6 w-4/5 h-4/5 bg-[#FEF3C7] rounded-[40%_60%_60%_40%/50%] -z-10" />
              <Image
                src="/images/feature-microlearning.png"
                alt="Belajar Sedikit Demi Sedikit Dengan Fokus Yang Jelas"
                width={601}
                height={552}
                className="w-full h-auto object-contain drop-shadow-xl relative z-10"
              />
            </div>
            <div className="md:col-span-5">
              <h3 className="text-3xl sm:text-4xl md:text-[40px] font-bold text-neutral-900 leading-snug">Belajar Sedikit Demi Sedikit Dengan Fokus Yang Jelas.</h3>
              <p className="mt-5 text-neutral-600 text-sm sm:text-base leading-relaxed">
                Setiap materi dipecah menjadi unit kecil berisi inti konsep yang langsung diikuti latihan, sehingga belajar terasa ringan, tidak melelahkan, dan mudah dilakukan setiap hari.
              </p>
            </div>
          </div>

          {/* Row 2: Text Left, Image Right */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-16 items-center">
            <div className="md:col-span-5 order-2 md:order-1">
              <h3 className="text-3xl sm:text-4xl md:text-[40px] font-bold text-neutral-900 leading-snug">Belajar Aktif Lewat Praktik, Bukan Hanya Membaca</h3>
              <p className="mt-5 text-neutral-600 text-sm sm:text-base leading-relaxed">
                Kamu akan mengerjakan berbagai tipe soal seperti pilihan ganda, drag &amp; drop, sorting, dan isian untuk memperkuat pemahaman di setiap unit.
              </p>
            </div>
            <div className="md:col-span-7 order-1 md:order-2 relative">
              {/* Yellow decorative blob */}
              <div className="absolute -bottom-6 -right-6 w-4/5 h-4/5 bg-[#FEF3C7] rounded-[60%_40%_40%_60%/50%] -z-10" />
              <Image
                src="/images/feature-practice.png"
                alt="Belajar Aktif Lewat Praktik, Bukan Hanya Membaca"
                width={679}
                height={527}
                className="w-full h-auto object-contain drop-shadow-xl relative z-10"
              />
            </div>
          </div>

          {/* Row 3: Image Left, Text Right */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-16 items-center">
            <div className="md:col-span-7 relative">
              {/* Yellow decorative blob */}
              <div className="absolute -bottom-6 -left-6 w-4/5 h-4/5 bg-[#FEF3C7] rounded-[40%_60%_60%_40%/50%] -z-10" />
              <Image
                src="/images/feature-gamification.png"
                alt="Gamifikasi Yang Membangun Kebiasaan Belajar"
                width={614}
                height={488}
                className="w-full h-auto object-contain drop-shadow-xl relative z-10"
              />
            </div>
            <div className="md:col-span-5">
              <h3 className="text-3xl sm:text-4xl md:text-[40px] font-bold text-neutral-900 leading-snug">Gamifikasi Yang Membangun Kebiasaan Belajar</h3>
              <p className="mt-5 text-neutral-600 text-sm sm:text-base leading-relaxed">
                Kabiru menggunakan EXP, level, streak, tantangan, dan leaderboard untuk membuat proses belajar lebih seru sekaligus mendorong konsistensi. Setiap latihan yang kamu selesaikan langsung
                tercatat sebagai progres.
              </p>
            </div>
          </div>

          {/* Row 4: Text Left, Image Right */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-16 items-center">
            <div className="md:col-span-5 order-2 md:order-1">
              <h3 className="text-3xl sm:text-4xl md:text-[40px] font-bold text-neutral-900 leading-snug">Pendamping Pintar Selama Proses Belajar</h3>
              <p className="mt-5 text-neutral-600 text-sm sm:text-base leading-relaxed">
                Kamu bisa langsung bertanya ke asisten AI saat mengerjakan soal. Setelah sesi latihan, asisten AI memberikan ringkasan hasil, menunjukkan kesalahan, dan bagian yang masih perlu
                ditingkatkan.
              </p>
            </div>
            <div className="md:col-span-7 order-1 md:order-2 relative">
              {/* Yellow decorative blob */}
              <div className="absolute -bottom-6 -right-6 w-4/5 h-4/5 bg-[#FEF3C7] rounded-[60%_40%_40%_60%/50%] -z-10" />
              <Image
                src="/images/feature-ai-assistant.png"
                alt="Pendamping Pintar Selama Proses Belajar"
                width={611}
                height={466}
                className="w-full h-auto object-contain drop-shadow-xl relative z-10"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* SECTION 4: STRUKTUR PEMBELAJARAN (DARK BLUE CONTAINER)   */}
      {/* ========================================================= */}
      <section id="struktur-kurikulum" className="py-12 sm:py-16 max-w-6xl mx-auto px-4 sm:px-6 w-full">
        <div className="bg-[#1B4D8E] text-white rounded-[32px] md:rounded-[40px] p-8 sm:p-12 md:p-14 shadow-2xl relative overflow-hidden">
          {/* Subtle corner glows */}
          <div className="absolute top-0 left-0 w-96 h-96 bg-blue-300/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-300/5 rounded-full blur-3xl pointer-events-none" />

          {/* Sub-section A: Struktur Kurikulum */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-14 items-center">
            {/* Left Column: Heading & Steps */}
            <div className="md:col-span-5">
              <span className="text-[#FFB200] text-sm font-semibold">Struktur Pembelajaran</span>
              <h2 className="text-3xl sm:text-4xl md:text-[42px] font-bold text-white leading-tight mt-3">Struktur Pembelajaran yang Membimbing Proses Belajar</h2>
              <p className="mt-5 text-white/75 text-sm sm:text-base leading-relaxed">
                Pembelajaran disusun dalam struktur yang jelas dan beberapa tingkat agar siswa dapat belajar secara fokus tanpa merasa kewalahan.
              </p>

              {/* Numbered Steps List */}
              <div className="mt-8 flex flex-col gap-5">
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-[#FF9F00] text-white font-extrabold flex items-center justify-center shrink-0 text-sm shadow-md">1</div>
                  <p className="text-sm sm:text-base text-white/90 leading-relaxed pt-0.5">Modul sebagai gambaran umum topik pembelajaran.</p>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-[#FF9F00] text-white font-extrabold flex items-center justify-center shrink-0 text-sm shadow-md">2</div>
                  <p className="text-sm sm:text-base text-white/90 leading-relaxed pt-0.5">Lesson sebagai penjabaran materi yang dipelajari secara berurutan.</p>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-[#FF9F00] text-white font-extrabold flex items-center justify-center shrink-0 text-sm shadow-md">3</div>
                  <p className="text-sm sm:text-base text-white/90 leading-relaxed pt-0.5">Stage sebagai tahapan microlearning berisi materi singkat dan latihan.</p>
                </div>
              </div>
            </div>

            {/* Right Column: Screenshot Eksplorasi/Modul */}
            <div className="md:col-span-7">
              <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-white/20">
                <Image src="/images/feature-eksplorasi.png" alt="Halaman Eksplorasi Modul Kabiru" width={560} height={560} className="w-full h-auto object-cover object-top" />
              </div>
            </div>
          </div>

          {/* Sub-section B: Apa yang Bisa Dipelajari di Kabiru? */}
          <div className="mt-16 sm:mt-24 pt-6">
            <h3 className="text-3xl sm:text-4xl md:text-[46px] font-bold text-white mb-10 leading-[1.2] tracking-tight">
              Apa yang Bisa
              <br />
              di Pelajari di Kabiru?
            </h3>

            {/* 6 Topic Pills */}
            <div className="flex flex-col gap-5 sm:gap-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6">
                {["Berpikir Komputasional", "Literasi Digital", "Algoritma Pemrograman"].map((topic) => (
                  <div
                    key={topic}
                    className="bg-[#214168] hover:bg-[#274c78] rounded-[36px] sm:rounded-full py-5 px-6 sm:px-8 text-center text-sm sm:text-base font-normal text-white/95 transition-all duration-200 cursor-pointer flex items-center justify-center min-h-[72px]"
                  >
                    {topic}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6">
                {["Analisis Data", "Literasi dan Etika Kecerdasan Artifisial", "Pemanfaatan dan Pengembangan Kecerdasan Artifisial"].map((topic) => (
                  <div
                    key={topic}
                    className="bg-[#214168] hover:bg-[#274c78] rounded-[36px] sm:rounded-full py-5 px-6 sm:px-8 text-center text-xs sm:text-[14px] md:text-[15px] font-normal text-white/95 transition-all duration-200 cursor-pointer flex items-center justify-center min-h-[72px] leading-snug"
                  >
                    {topic}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* SECTION 5: APA YANG AKAN KAMU DAPATKAN?                    */}
      {/* ========================================================= */}
      <section id="keuntungan" className="py-16 sm:py-24 max-w-6xl mx-auto px-4 sm:px-6 w-full">
        {/* Centered Title */}
        <div className="text-center max-w-3xl mx-auto mb-14 sm:mb-16">
          <h2 className="text-3xl sm:text-4xl md:text-[42px] font-bold text-neutral-900 leading-tight">
            Apa yang Akan Kamu
            <br />
            Dapatkan?
          </h2>
        </div>

        {/* 3 Benefit Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {/* Card 1: Progres Terukur */}
          <div className="bg-[#FEF3C7] rounded-[28px] sm:rounded-[32px] p-8 sm:p-9 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1">
            <div>
              <div className="w-14 h-14 rounded-full bg-[#FDE047] flex items-center justify-center text-[#EAB308] shadow-sm mb-8">
                <TrendingUp size={26} className="text-[#CA8A04]" />
              </div>
              <h3 className="text-2xl sm:text-[26px] font-bold text-neutral-900 leading-snug">
                Progres
                <br />
                Terukur
              </h3>
              <p className="mt-5 text-neutral-700 text-sm sm:text-[15px] leading-relaxed">Pantau perkembangan belajarmu melalui level, statistik latihan, dan pencapaian.</p>
            </div>
          </div>

          {/* Card 2: Feedback & Rekomendasi */}
          <div className="bg-[#FEF3C7] rounded-[28px] sm:rounded-[32px] p-8 sm:p-9 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1">
            <div>
              <div className="w-14 h-14 rounded-full bg-[#FDE047] flex items-center justify-center text-[#0284C7] shadow-sm mb-8">
                <Megaphone size={26} className="text-[#0284C7]" />
              </div>
              <h3 className="text-2xl sm:text-[26px] font-bold text-neutral-900 leading-snug">
                Feedback &amp;
                <br />
                Rekomendasi
              </h3>
              <p className="mt-5 text-neutral-700 text-sm sm:text-[15px] leading-relaxed">Dapatkan koreksi, penjelasan instan, dan saran materi dari asisten AI.</p>
            </div>
          </div>

          {/* Card 3: Konsistensi Belajar */}
          <div className="bg-[#FEF3C7] rounded-[28px] sm:rounded-[32px] p-8 sm:p-9 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1">
            <div>
              <div className="w-14 h-14 rounded-full bg-[#FDE047] flex items-center justify-center text-[#38BDF8] shadow-sm mb-8">
                <BookOpen size={26} className="text-[#0284C7]" />
              </div>
              <h3 className="text-2xl sm:text-[26px] font-bold text-neutral-900 leading-snug">
                Konsistensi
                <br />
                Belajar
              </h3>
              <p className="mt-5 text-neutral-700 text-sm sm:text-[15px] leading-relaxed">Kabiru membantumu membangun kebiasaan belajar yang rutin dan berkelanjutan.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* SECTION 6: CALL TO ACTION (CTA BANNER)                     */}
      {/* ========================================================= */}
      <section className="py-8 sm:py-12 max-w-6xl mx-auto px-4 sm:px-6 w-full">
        <div className="bg-[#1E5292] rounded-[32px] md:rounded-[40px] px-8 py-14 sm:py-16 md:py-20 text-center text-white shadow-xl relative overflow-hidden">
          <h2 className="text-2xl sm:text-3xl md:text-[38px] font-bold max-w-3xl mx-auto leading-tight text-white">
            Mulai Perjalanan Koding &amp;
            <br />
            Kecerdasan Artifisial Bersama Kabiru
          </h2>

          <p className="text-white/85 text-sm sm:text-base max-w-xl mx-auto mt-4 leading-relaxed">Belajar lebih terarah, lebih seru, dan didukung asisten AI. Semua dalam satu platform.</p>

          <div className="mt-8 flex justify-center">
            <Link href="/dashboard">
              <button type="button" className="bg-[#FF9F00] hover:bg-[#e68e00] text-white font-semibold px-8 py-3 rounded-xl text-sm sm:text-base shadow-md transition-all duration-200 cursor-pointer">
                Coba Sekarang
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* SECTION 7: FOOTER                                         */}
      {/* ========================================================= */}
      <footer className="bg-[#031833] text-neutral-300 pt-16 pb-8 mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12">
            {/* Col 1: Brand & Description */}
            <div className="md:col-span-5 flex flex-col gap-4">
              <Link href="/" className="inline-block bg-white rounded-xl px-3 py-2 w-fit shadow-md">
                <Image src="/images/logo-aizone.png" alt="AIZONE - Learning AI Concepts" width={160} height={48} className="h-8 sm:h-9 w-auto object-contain" />
              </Link>
              <p className="text-xs sm:text-[13px] text-neutral-300/80 leading-relaxed max-w-sm mt-1">
                Platform pembelajaran berbasis web yang membantu siswa mempelajari koding dan kecerdasan artifisial secara bertahap dan terstruktur. Materi disusun berdasarkan kurikulum pembelajaran
                koding dan AI, dilengkapi latihan interaktif untuk mendukung pemahaman konsep.
              </p>
            </div>

            {/* Col 2: Navigasi */}
            <div className="md:col-span-2 flex flex-col gap-3">
              <span className="text-sm font-semibold text-white">Navigasi</span>
              <ul className="flex flex-col gap-2.5 text-xs sm:text-[13px] text-neutral-300/80">
                <li>
                  <a href="#beranda" className="hover:text-white transition-colors">
                    Beranda
                  </a>
                </li>
                <li>
                  <a href="#struktur-kurikulum" className="hover:text-white transition-colors">
                    Kurikulum
                  </a>
                </li>
                <li>
                  <a href="#fitur" className="hover:text-white transition-colors">
                    Fitur
                  </a>
                </li>
                <li>
                  <a href="#mengapa-kabiru" className="hover:text-white transition-colors">
                    Tentang Kami
                  </a>
                </li>
              </ul>
            </div>

            {/* Col 3: Fitur */}
            <div className="md:col-span-2 flex flex-col gap-3">
              <span className="text-sm font-semibold text-white">Fitur</span>
              <ul className="flex flex-col gap-2.5 text-xs sm:text-[13px] text-neutral-300/80">
                <li>
                  <a href="#struktur-kurikulum" className="hover:text-white transition-colors">
                    Pembelajaran Bertahap
                  </a>
                </li>
                <li>
                  <a href="#pengalaman-belajar" className="hover:text-white transition-colors">
                    Latihan Soal Interaktif
                  </a>
                </li>
                <li>
                  <a href="#pengalaman-belajar" className="hover:text-white transition-colors">
                    Gamifikasi
                  </a>
                </li>
                <li>
                  <a href="#pengalaman-belajar" className="hover:text-white transition-colors">
                    Asisten AI
                  </a>
                </li>
              </ul>
            </div>

            {/* Col 4: Informasi */}
            <div className="md:col-span-2 flex flex-col gap-3">
              <span className="text-sm font-semibold text-white">Informasi</span>
              <ul className="flex flex-col gap-2.5 text-xs sm:text-[13px] text-neutral-300/80">
                <li>
                  <span className="hover:text-white transition-colors cursor-pointer">Pusat Bantuan</span>
                </li>
                <li>
                  <span className="hover:text-white transition-colors cursor-pointer">Kebijakan Privasi</span>
                </li>
                <li>
                  <span className="hover:text-white transition-colors cursor-pointer">Syarat &amp; Ketentuan</span>
                </li>
              </ul>
            </div>

            {/* Col 5: Sosial */}
            <div className="md:col-span-1 flex flex-col gap-3">
              <span className="text-sm font-semibold text-white">Sosial</span>
              <div className="flex items-center gap-3 text-white">
                {/* Facebook icon */}
                <a href="#" aria-label="Facebook" className="hover:text-[#FFB200] transition-colors">
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95C18.05 21.45 22 17.19 22 12z" />
                  </svg>
                </a>
                {/* Instagram icon */}
                <a href="#" aria-label="Instagram" className="hover:text-[#FFB200] transition-colors">
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                  </svg>
                </a>
                {/* LinkedIn icon */}
                <a href="#" aria-label="LinkedIn" className="hover:text-[#FFB200] transition-colors">
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                  </svg>
                </a>
                {/* X (formerly Twitter) icon */}
                <a href="#" aria-label="X (Twitter)" className="hover:text-[#FFB200] transition-colors">
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-400">
            <p>© Copyright KABIRU 2026. All Rights Reserved</p>
            <p>Disusun berdasarkan Kurikulum Koding dan Kecerdasan Artifisial</p>
          </div>
        </div>
      </footer>
    </div>
  );
}