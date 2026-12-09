import type { PracticeCodeBlockProps } from "@/types/practiceLesson";

export default function PracticeCodeBlock({ language, showLanguage, className, children }: PracticeCodeBlockProps) {
  const shouldShowHeader = showLanguage && Boolean(language);

  return (
    <div className="overflow-hidden rounded-[10px]">
      {shouldShowHeader && <div className="bg-[#2F2F2F] px-6 py-2 text-sm text-[#B4B4B4]">{language}</div>}

      <pre className={["m-0 overflow-x-auto bg-[#0D0D0D]", "px-6 py-6 font-mono text-sm leading-relaxed text-[#F1F5F9]", "whitespace-pre", shouldShowHeader ? "" : "rounded-[4px]"].join(" ")}>
        <code className={className}>{children}</code>
      </pre>
    </div>
  );
}
