import Link from "next/link";

import type { SandboxHeaderProps } from "@/types/practiceStudyCase";

export default function SandboxHeader({ category, itemId, moduleLabel, title, description, isSubmitted }: SandboxHeaderProps) {
  return (
    <header className="flex items-start gap-6 rounded-[14px] border-2 border-[#3674B5] bg-white px-6 py-5 text-[#3F3F46] shadow-[0_6px_0_#3674B5] md:px-[30px]">
      {/* Button Kembali */}
      <Link
        href={`/practice/${category}/${itemId}`}
        aria-label="Kembali ke materi"
        className="flex h-8 w-8 shrink-0 items-center justify-center text-[#277BC0] transition-colors hover:text-[#2370AF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5A623]"
      >
        <svg viewBox="0 0 32 32" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M19 6L9 16l10 10" />
          <path d="M10 16h17" />
        </svg>
      </Link>

      {/* Informasi Studi Kasus */}
      <div className="min-w-0">
        <p className="mb-1 font-['Encode_Sans',sans-serif] text-base font-medium text-[#A1A1AA] md:text-lg">{moduleLabel}</p>

        <h1 className="mb-2 font-['Encode_Sans',sans-serif] text-xl font-bold leading-8 md:text-2xl">{title}</h1>

        <p className="text-sm leading-relaxed md:text-base">{isSubmitted ? "Jawaban sudah disubmit dan tidak dapat diubah kembali." : description}</p>
      </div>
    </header>
  );
}
