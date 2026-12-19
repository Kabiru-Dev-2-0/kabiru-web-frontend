import type { StudyCaseCategory } from "@/types/practiceStudyCase";

export interface PracticeStudyCaseResultCriterion {
  id: string;
  label: string;
  chartLabel: string;
  score: number;
}

export interface PracticeStudyCaseResult {
  category: StudyCaseCategory;
  itemId: string;
  level: string;
  score: number;
  rating: string;
  feedback: string;
  criteria: PracticeStudyCaseResultCriterion[];
}

export interface StoredPracticeStudyCaseResult extends PracticeStudyCaseResult {
  submittedAt: string;
  completedQuestionIds: string[];
}

export interface PracticeStudyCaseResultPageProps {
  category: StudyCaseCategory;
  itemId: string;
}

export interface ResultFeedbackCardProps {
  feedback: string;
}

export interface ResultRadarChartProps {
  criteria: PracticeStudyCaseResultCriterion[];
}

export interface ResultMetricListProps {
  criteria: PracticeStudyCaseResultCriterion[];
}

export interface ResultActionsProps {
  reviewHref: string;
  continueHref: string;
}
