import { notFound } from "next/navigation";

import PracticeStudyCaseResultPage from "@/components/practice/sandbox/result/PracticeStudyCaseResultPage";

interface StudyCaseResultPageProps {
  params: Promise<{
    category: string;
    itemId: string;
  }>;
}

export default async function StudyCaseResultRoute({ params }: StudyCaseResultPageProps) {
  const { category, itemId } = await params;

  if (category !== "algoritma" && category !== "pemrograman") notFound();

  return <PracticeStudyCaseResultPage category={category} itemId={itemId} />;
}
