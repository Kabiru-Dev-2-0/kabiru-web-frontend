import { Suspense } from "react";
import { notFound } from "next/navigation";

import PracticeLessonPage from "@/components/practice/detail/PracticeLessonPage";
import { practiceLessonData } from "@/data/practiceLessonData";

interface PracticeDetailPageProps {
  params: Promise<{
    category: string;
    itemId: string;
  }>;
}

interface PracticeLessonResolverProps {
  category: string;
  itemId: string;
}

function PracticeLessonResolver({ category, itemId }: PracticeLessonResolverProps) {
  if (category !== "algoritma" && category !== "pemrograman") {
    notFound();
  }

  const lesson = practiceLessonData.find((item) => item.category === category && item.parentId === itemId);

  if (!lesson) {
    notFound();
  }

  return <PracticeLessonPage lesson={lesson} />;
}

function PracticeLessonLoading() {
  return (
    <div className="mx-auto max-w-[1440px] px-5 py-12 lg:px-16">
      <div className="mb-12 h-10 w-72 animate-pulse rounded-lg bg-[#F0F1F3]" />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[300px_minmax(0,1fr)]">
        <div className="space-y-4">
          <div className="h-6 w-40 animate-pulse rounded bg-[#F0F1F3]" />
          <div className="h-10 animate-pulse rounded bg-[#F0F1F3]" />
          <div className="h-10 animate-pulse rounded bg-[#F0F1F3]" />
          <div className="h-10 animate-pulse rounded bg-[#F0F1F3]" />
        </div>

        <div className="space-y-5">
          <div className="h-10 w-3/4 animate-pulse rounded bg-[#F0F1F3]" />
          <div className="h-24 animate-pulse rounded bg-[#F0F1F3]" />
          <div className="h-48 animate-pulse rounded bg-[#F0F1F3]" />
        </div>
      </div>
    </div>
  );
}

export default function PracticeDetailPage({ params }: PracticeDetailPageProps) {
  return (
    <Suspense fallback={<PracticeLessonLoading />}>
      {params.then(({ category, itemId }) => (
        <PracticeLessonResolver category={category} itemId={itemId} />
      ))}
    </Suspense>
  );
}
