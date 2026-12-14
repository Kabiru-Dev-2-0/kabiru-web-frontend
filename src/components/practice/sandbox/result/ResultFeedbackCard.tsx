import type { ResultFeedbackCardProps } from "@/types/practiceStudyCaseResult";

export default function ResultFeedbackCard({ feedback }: ResultFeedbackCardProps) {
  return (
    <section className="mx-auto mt-[13px] flex min-h-[242px] w-full max-w-[1229px] items-center rounded-2xl bg-[#E9F2F9] px-6 py-7 text-left md:px-[38px] md:py-[31px]">
      <p className="max-w-[1152px] font-['Encode_Sans',sans-serif] text-base font-medium leading-relaxed text-[#3F3F46] md:text-xl lg:text-2xl lg:leading-8">{feedback}</p>
    </section>
  );
}
