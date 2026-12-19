"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import PracticeLessonMarkdown from "./PracticeLessonMarkdown";
import PracticeLessonTOC from "./PracticeLessonTOC";
import PracticeLessonSection from "./PracticeLessonSection";

import type { PracticeLessonPageProps } from "@/types/practiceLesson";

export default function PracticeLessonPage({ lesson }: PracticeLessonPageProps) {
  const firstSectionId = lesson.sections[0]?.id ?? "";
  const hasTableOfContents = lesson.sections.some((section) => section.label.trim().length > 0);

  const [activeSectionId, setActiveSectionId] = useState(() => {
    const hash = typeof window === "undefined" ? "" : decodeURIComponent(window.location.hash.slice(1));
    return lesson.sections.some((section) => section.id === hash) ? hash : firstSectionId;
  });

  const activeSection = lesson.sections.find((section) => section.id === activeSectionId);

  const handleSectionChange = (sectionId: string) => {
    setActiveSectionId(sectionId);

    window.history.replaceState(null, "", `#${sectionId}`);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-20 pt-12 lg:px-16">
      {/* Judul Materi */}
      <div className="mb-12 flex items-center gap-6">
        <Link
          href="/practice"
          aria-label="Kembali ke Practice"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#3F3F46] transition-colors hover:bg-[#F0F1F3] hover:text-[#277BC0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5295CD]"
        >
          <ArrowLeft size={32} />
        </Link>

        <h1 className="text-2xl font-semibold text-[#3F3F46] md:text-[32px]">{lesson.title}</h1>
      </div>

      {/* Layout Daftar Isi dan Konten */}
      <div className={["grid grid-cols-1 items-start gap-8", hasTableOfContents ? "lg:grid-cols-[300px_minmax(0,1fr)]" : ""].join(" ")}>
        {hasTableOfContents && <PracticeLessonTOC sections={lesson.sections} activeSectionId={activeSectionId} onSectionChange={handleSectionChange} />}

        <section aria-live="polite" className="min-w-0">
          {lesson.introduction && <PracticeLessonMarkdown markdown={lesson.introduction} showCodeLanguage={lesson.category === "pemrograman"} />}
          {activeSection && <PracticeLessonSection key={`${lesson.id}-${activeSection.id}`} section={activeSection} showCodeLanguage={lesson.category === "pemrograman"} />}
        </section>
      </div>
    </div>
  );
}
