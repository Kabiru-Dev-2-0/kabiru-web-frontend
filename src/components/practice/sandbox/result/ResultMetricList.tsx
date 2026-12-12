import type { ResultMetricListProps } from "@/types/practiceStudyCaseResult";

export default function ResultMetricList({ criteria }: ResultMetricListProps) {
  return (
    <dl className="flex h-auto w-full max-w-[653px] flex-col justify-center bg-[#FBFDFF] px-4 py-5 text-left font-['Mulish',sans-serif] font-semibold md:px-6 lg:mr-[-4px] lg:h-[325px] lg:px-[13px] lg:py-0">
      {criteria.map((item) => (
        <div key={item.id} className="flex min-h-[48px] items-center justify-between gap-5 text-base leading-relaxed md:min-h-[54px] md:text-xl lg:text-[23px]">
          <dt className="text-[#3F3F46]">{item.label}</dt>

          <dd className="shrink-0 font-extrabold text-[#3674B5] tabular-nums">{item.score}</dd>
        </div>
      ))}
    </dl>
  );
}
