"use client";

import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/Button";

import type { ResultActionsProps } from "@/types/practiceStudyCaseResult";

export default function ResultActions({ reviewHref, continueHref }: ResultActionsProps) {
  const router = useRouter();

  return (
    <div className="mt-12 flex flex-wrap justify-center gap-4 md:mt-[123px] md:gap-6">
      {/* Ulas Materi */}
      <Button
        variant="primary-outline"
        onClick={() => router.push(reviewHref)}
        className="!h-auto !min-h-[60px] !w-auto !rounded-[14px] !border-2 !border-[#E4E4E7] !bg-white !px-6 !py-[14px] !font-['Encode_Sans',sans-serif] !text-base !font-medium !leading-8 !text-[#3674B5] !shadow-[0_4px_0_#E4E4E7] hover:!scale-100 active:!translate-y-1 active:!shadow-[0_2px_0_#E4E4E7] md:!text-xl"
      >
        Ulas Materi
      </Button>

      {/* Lanjutkan */}
      <Button
        variant="primary"
        onClick={() => router.push(continueHref)}
        className="!h-auto !min-h-[60px] !w-auto !rounded-[14px] !border-0 !bg-[#3674B5] !px-6 !py-[14px] !font-['Encode_Sans',sans-serif] !text-base !font-medium !leading-8 !text-white !shadow-[0_4px_0_#205994] hover:!scale-100 hover:!bg-[#205994] active:!translate-y-1 active:!shadow-[0_2px_0_#205994] md:!text-xl"
      >
        Lanjutkan
      </Button>
    </div>
  );
}
