"use client";

import type { PracticeLessonTOCProps } from "@/types/practiceLesson";

export default function PracticeLessonTOC({ sections, activeSectionId, onSectionChange }: PracticeLessonTOCProps) {
  return (
    <nav aria-label="Daftar bagian" className="lg:sticky lg:top-[110px]">
      <h2 className="mb-8 text-xl font-semibold text-[#3F3F46]">DAFTAR BAGIAN</h2>

      <ul className="m-0 list-none space-y-0 p-0">
        {sections.map((section, index) => {
          const isActive = activeSectionId === section.id;

          const prefix = String.fromCharCode(97 + index);

          return (
            <li key={section.id}>
              <button
                type="button"
                aria-current={isActive ? "page" : undefined}
                onClick={() => onSectionChange(section.id)}
                className={[
                  "flex h-[39px] w-full items-center gap-1.5",
                  "border-l-[3px] px-[10px] py-[7px]",
                  "text-left text-base leading-6 transition-colors",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5295CD]",
                  isActive ? "border-[#2370AF] text-[#2370AF]" : "border-[#9BA1AB] text-[#3F3F46] hover:border-[#277BC0] hover:text-[#277BC0]",
                ].join(" ")}
              >
                <span className="shrink-0">{prefix}.</span>

                <span className="truncate">{section.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
