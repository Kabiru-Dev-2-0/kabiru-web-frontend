export type PracticeLessonCategory = "algoritma" | "pemrograman";

export interface PracticeLessonNextAction {
  label: string;
  href: string;
}

export interface PracticeLessonSection {
  id: string;
  label: string;
  heading?: string;
  markdown: string;
  nextAction?: PracticeLessonNextAction;
}

export interface PracticeLesson {
  id: string;
  category: PracticeLessonCategory;
  parentId: string;
  title: string;
  introduction?: string;
  sections: PracticeLessonSection[];
}

export interface PracticeLessonPageProps {
  lesson: PracticeLesson;
}

export interface PracticeLessonTOCProps {
  sections: PracticeLessonSection[];
  activeSectionId: string;
  onSectionChange: (sectionId: string) => void;
}

export interface PracticeLessonSectionProps {
  section: PracticeLessonSection;
  showCodeLanguage: boolean;
}

export interface PracticeLessonMarkdownProps {
  markdown: string;
  showCodeLanguage: boolean;
}

export interface PracticeCodeBlockProps {
  language?: string;
  showLanguage: boolean;
  className?: string;
  children: React.ReactNode;
}

export interface PracticeInformationBlockProps {
  title: React.ReactNode;
  children: React.ReactNode;
}
