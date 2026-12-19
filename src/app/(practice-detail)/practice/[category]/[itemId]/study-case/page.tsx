import { notFound } from "next/navigation";

import PracticeStudyCaseDataPage from "@/components/practice/sandbox/PracticeStudyCaseDataPage";

interface StudyCasePageProps {
  params: Promise<{
    category: string;
    itemId: string;
  }>;
}

function isStudyCaseCategory(category: string): category is "algoritma" | "pemrograman" {
  return category === "algoritma" || category === "pemrograman";
}

export default async function StudyCasePage({ params }: StudyCasePageProps) {
  const { category, itemId } = await params;

  if (!isStudyCaseCategory(category)) notFound();
  return <PracticeStudyCaseDataPage category={category} itemId={itemId} />;
}
