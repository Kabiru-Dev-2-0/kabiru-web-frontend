import LearningJourneyPageContent from "@/components/belajar/journey/LearningJourneyPageContent";
import DashboardWidgets from "@/components/dashboard/DashboardWidgets";

interface LearningJourneyPageProps {
  params: Promise<{ materialId: string }>;
}

export default async function LearningJourneyPage({ params }: LearningJourneyPageProps) {
  const { materialId: topicId } = await params;

  return (
    <div className="grid grid-cols-12 gap-8">
      <div className="col-span-12 space-y-12 xl:col-span-8">
        <LearningJourneyPageContent topicId={topicId} />
      </div>

      <div className="col-span-12 xl:col-span-4">
        <DashboardWidgets className="space-y-6" />
      </div>
    </div>
  );
}
