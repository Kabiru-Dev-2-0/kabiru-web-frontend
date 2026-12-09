import Link from "next/link";
import { ArrowRight } from "lucide-react";

import PracticeLessonMarkdown from "./PracticeLessonMarkdown";

import type { PracticeLessonSectionProps } from "@/types/practiceLesson";

export default function PracticeLessonSection({ section, showCodeLanguage }: PracticeLessonSectionProps) {
  return (
    <div className="flex min-h-[520px] max-w-[980px] flex-col gap-8">
      {/* Judul Bagian */}
      {section.heading && <h2 className="text-[28px] font-semibold leading-snug text-[#3F3F46] md:text-[32px]">{section.heading}</h2>}

      {/* Markdown Content */}
      <PracticeLessonMarkdown markdown={section.markdown} showCodeLanguage={showCodeLanguage} />

      {/* Button Lanjut Studi Kasus */}
      {section.nextAction && (
        <div className="mt-6 flex justify-end">
          <Link
            href={section.nextAction.href}
            className="flex h-[42px] w-[190px] items-center justify-center gap-2 rounded-lg border-[3px] border-[#2370AF] bg-[#277BC0] px-2 text-xs font-semibold text-white shadow-[0_6px_0_#2370AF] transition-transform active:translate-y-1 active:shadow-[0_2px_0_#2370AF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#277BC0]"
          >
            {section.nextAction.label}
            <ArrowRight size={16} />
          </Link>
        </div>
      )}
    </div>
  );
}
