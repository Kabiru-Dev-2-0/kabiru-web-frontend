"use client";

import { Play } from "lucide-react";

import { Button } from "@/components/ui/Button";

import type { SandboxActionsProps } from "@/types/practiceStudyCase";

export default function SandboxActions({ isRunning, isSubmitting, isSubmitted, onRun, onSubmit }: SandboxActionsProps) {
  return (
    <div className="mt-[17px] flex flex-wrap justify-end gap-[19px]">
      {/* Button Uji Coba */}
      <Button
        variant="primary-outline"
        leftIcon={<Play size={16} fill="currentColor" />}
        disabled={isRunning || isSubmitting || isSubmitted}
        onClick={onRun}
        className="!w-[142px] !bg-[#6A7282] !border-[#606876] !text-white !shadow-[0_6px_0_#606876] hover:!bg-[#606876] active:!shadow-[0_2px_0_#606876] disabled:!opacity-60"
      >
        {isRunning ? "Menjalankan..." : "Uji Coba"}
      </Button>

      {/* Button Submit */}
      <Button
        variant={!isSubmitted && !isRunning ? "primary" : "disabled"}
        disabled={isSubmitted || isRunning || isSubmitting}
        onClick={onSubmit}
        className="!w-[141px] !text-white"
      >
        {isSubmitted ? "Terkirim" : isSubmitting ? "Mengirim..." : "Submit"}
      </Button>
    </div>
  );
}
