"use client";

import SandboxSteps from "./SandboxSteps";

import type { SandboxQuestionPanelProps } from "@/types/practiceStudyCase";

export default function SandboxQuestionPanel({ questions, activeIndex, onStepChange, disabled = false }: SandboxQuestionPanelProps) {
  const activeQuestion = questions[activeIndex];

  if (!activeQuestion) {
    return null;
  }

  return (
    <aside className="h-auto w-full flex-none rounded-lg border border-[#A1A1A1] bg-[rgba(113,113,122,0.15)] px-5 pb-6 pt-5 lg:h-[476px] lg:w-[331px] lg:overflow-y-auto">
      {/* Navigasi Soal */}
      <SandboxSteps questions={questions} activeIndex={activeIndex} onStepChange={onStepChange} disabled={disabled} />

      {/* Label Soal */}
      <p className="mb-2 mt-5 text-sm font-bold text-[#277BC0]">SOAL {activeIndex + 1}</p>

      {/* Judul Soal */}
      <h2 className="mb-5 text-xl font-semibold leading-snug text-[#3A3F48]">{activeQuestion.title}</h2>

      {/* Deskripsi */}
      <h3 className="mb-1.5 text-sm font-semibold text-[#3A3F48]">Deskripsi Soal</h3>

      <p className="mb-5 text-sm leading-relaxed text-[#3A3F48]">{activeQuestion.description}</p>

      {/* Output yang Diharapkan */}
      <h3 className="mb-1.5 text-sm font-semibold text-[#3A3F48]">Output yang Diharapkan</h3>

      <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-lg bg-white p-3.5 font-sans text-sm leading-relaxed text-[#3A3F48]">{activeQuestion.expectedOutput}</pre>
    </aside>
  );
}
