import { Suspense } from "react";
import { notFound } from "next/navigation";

import PracticeSandbox from "@/components/practice/sandbox/PracticeSandbox";

import { practiceStudyCaseData } from "@/data/practiceStudyCaseData";

interface StudyCasePageProps {
  params: Promise<{
    category: string;
    itemId: string;
  }>;
}

async function StudyCaseContent({ params }: StudyCasePageProps) {
  const { category, itemId } = await params;

  const studyCase = practiceStudyCaseData.find((item) => item.category === category && item.itemId === itemId);

  if (!studyCase) {
    notFound();
  }

  return <PracticeSandbox key={`${category}-${itemId}`} studyCase={studyCase} />;
}

function StudyCaseLoading() {
  return (
    <div className="mx-auto max-w-[1440px] px-5 py-12 lg:px-16">
      <div className="mb-10 h-24 animate-pulse rounded-[14px] bg-[#F0F1F3]" />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[331px_minmax(0,1fr)]">
        <div className="h-[476px] animate-pulse rounded-lg bg-[#F0F1F3]" />

        <div className="h-[476px] animate-pulse rounded-lg bg-[#F0F1F3]" />
      </div>
    </div>
  );
}

export default function StudyCasePage({ params }: StudyCasePageProps) {
  return (
    <Suspense fallback={<StudyCaseLoading />}>
      <StudyCaseContent params={params} />
    </Suspense>
  );
}
