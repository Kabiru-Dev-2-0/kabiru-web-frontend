import type { PracticeHeaderProps } from "@/types/practice";

export default function PracticeHeader({ title, description }: PracticeHeaderProps) {
  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold leading-8 text-[#3A3F48]">{title}</h1>

      <p className="max-w-[80ch] text-base leading-relaxed text-[#606876]">{description}</p>
    </div>
  );
}
