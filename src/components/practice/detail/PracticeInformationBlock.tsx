import Image from "next/image";

import type { PracticeInformationBlockProps } from "@/types/practiceLesson";

export default function PracticeInformationBlock({ title, children }: PracticeInformationBlockProps) {
  return (
    <div className="relative mt-7 rounded-[14px] border-2 border-[#C0C0C0] bg-[rgba(113,113,122,0.15)] px-6 pb-7 pt-9">
      {/* Information Badge */}
      <div className="absolute -top-6 left-5 z-10 flex min-h-12 items-center gap-1 rounded-full bg-[#3674B5] px-4 pl-2 pr-4 text-base font-medium text-white whitespace-nowrap">
        <Image src="/icons/lamp.svg" alt="" width={28} height={28} className="h-7 w-7 shrink-0" />

        <span className="font-medium leading-tight">{title}</span>
      </div>

      {/* Information Content */}
      <div className="text-base leading-relaxed text-[#27272A]">{children}</div>
    </div>
  );
}
