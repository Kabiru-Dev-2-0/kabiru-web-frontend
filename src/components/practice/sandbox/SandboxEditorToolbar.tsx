import ProgrammingLanguageIcon from "@/components/practice/ProgrammingLanguageIcon";
import type { SandboxLanguage } from "@/types/practiceStudyCase";

interface SandboxEditorToolbarProps {
  language: SandboxLanguage;
  filename: string;
}

export default function SandboxEditorToolbar({ language, filename }: SandboxEditorToolbarProps) {
  return (
    <div className="flex h-[36px] shrink-0 items-center gap-3 bg-[#1F2329] px-3">
      {/* Window Controls */}
      <div className="flex w-[41px] shrink-0 items-center gap-[5px]">
        <span className="h-[10px] w-[10px] rounded-full bg-[#FF5F57]" />
        <span className="h-[10px] w-[10px] rounded-full bg-[#FEBC2E]" />
        <span className="h-[10px] w-[10px] rounded-full bg-[#28C840]" />
      </div>

      {/* File Tab */}
      <div className="ml-1 flex h-[31px] items-center gap-2 rounded-t-[5px] bg-[#0D1117] px-3.5">
        <div className="relative h-4 w-4 shrink-0 overflow-hidden">
          <div className="absolute left-0 top-0 origin-top-left scale-[0.3333]">
            <ProgrammingLanguageIcon icon={language} />
          </div>
        </div>

        <span className="font-sans text-[11px] font-medium text-white">{filename}</span>
      </div>
    </div>
  );
}
