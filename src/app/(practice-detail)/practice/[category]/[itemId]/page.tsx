import { notFound } from "next/navigation";

import PracticeLessonDataPage from "@/components/practice/detail/PracticeLessonDataPage";

interface PracticeDetailPageProps {
  params: Promise<{
    category: string;
    itemId: string;
  }>;
}

export default async function PracticeDetailPage({ params }: PracticeDetailPageProps) {
  const { category, itemId } = await params;
  if (category !== "algoritma" && category !== "pemrograman") notFound();
  return <PracticeLessonDataPage category={category} itemId={itemId} />;
}
