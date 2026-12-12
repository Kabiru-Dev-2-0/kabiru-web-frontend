export type PracticeCategoryId = "algoritma" | "pemrograman";

export type ProgrammingLanguageIconKey = "python" | "php" | "javascript";

export type PracticeProgressStatus = "in-progress" | "not-started";

export interface PracticeCategory {
  id: PracticeCategoryId;
  label: string;
  title: string;
  description: string;
}

export interface PracticeAlgorithmTopic {
  id: string;
  order: number;
  title: string;
  description: string;
}

export interface PracticeProgrammingLanguage {
  id: string;
  name: string;
  icon: ProgrammingLanguageIconKey;
  status: PracticeProgressStatus;
  statusLabel: string;
  progress: number;
  completedMaterials: number;
  totalMaterials: number;
}

export interface PracticePageData {
  categories: PracticeCategory[];
  algorithmTopics: PracticeAlgorithmTopic[];
  programmingLanguages: PracticeProgrammingLanguage[];
}

export interface PracticeHeaderProps {
  title: string;
  description: string;
}

export interface PracticeTabsProps {
  categories: PracticeCategory[];
  activeCategory: PracticeCategoryId;
  onCategoryChange: (category: PracticeCategoryId) => void;
}

export interface PracticePageContentProps {
  data: PracticePageData;
}

export interface PracticeAlgorithmListProps {
  topics: PracticeAlgorithmTopic[];
}

export interface PracticeAlgorithmItemProps {
  item: PracticeAlgorithmTopic;
}

export interface PracticeLanguageListProps {
  languages: PracticeProgrammingLanguage[];
}

export interface PracticeLanguageItemProps {
  item: PracticeProgrammingLanguage;
}

export interface ProgrammingLanguageIconProps {
  icon: ProgrammingLanguageIconKey;
}
