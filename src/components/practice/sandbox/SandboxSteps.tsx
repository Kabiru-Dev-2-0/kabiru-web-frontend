"use client";

import { LessonButton } from "@/components/ui/LessonButton";

import type { SandboxStepsProps } from "@/types/practiceStudyCase";

export default function SandboxSteps({ questions, activeIndex, onStepChange, disabled = false }: SandboxStepsProps) {
  return (
    <div className="flex h-[68px] items-start justify-center gap-[16.8px] border-b border-[#A1A1A1]">
      {questions.map((question, index) => {
        const isActive = activeIndex === index;

        return (
          <LessonButton
            key={question.id}
            status={disabled ? "locked" : isActive ? "current" : "done"}
            number={index + 1}
            size={47.7}
            onClick={() => onStepChange(index)}
            ariaLabel={`Buka soal ${index + 1}: ${question.title}`}
            topColor={isActive ? "#277BC0" : "#8B909A"}
            sideColor={isActive ? "#1D5A93" : "#636A7B"}
            icon={<span className="text-[14px] font-extrabold text-white">{index + 1}</span>}
            className="shrink-0"
          />
        );
      })}
    </div>
  );
}
