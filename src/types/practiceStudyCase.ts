export type SandboxLanguage = "python" | "javascript";

export type StudyCaseCategory = "algoritma" | "pemrograman";

export interface PracticeStudyCaseQuestion {
  id: string;
  title: string;
  description: string;
  expectedOutput: string;
  starterCode: string;
}

export interface PracticeStudyCase {
  id: string;
  category: StudyCaseCategory;
  itemId: string;
  moduleLabel: string;
  title: string;
  description: string;
  language: SandboxLanguage;
  filename: string;
  questions: PracticeStudyCaseQuestion[];
}

export interface SandboxQuestionPanelProps {
  questions: PracticeStudyCaseQuestion[];
  activeIndex: number;
  onStepChange: (index: number) => void;
  disabled?: boolean;
}

export interface SandboxCodeEditorProps {
  language: SandboxLanguage;
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
}

export interface SandboxTerminalProps {
  language: SandboxLanguage;
  output: string;
  isRunning: boolean;
}

export interface SandboxActionsProps {
  isRunning: boolean;
  isSubmitting: boolean;
  isSubmitted: boolean;
  onRun: () => void;
  onSubmit: () => void;
}

export interface SandboxHeaderProps {
  category: StudyCaseCategory;
  itemId: string;
  moduleLabel: string;
  title: string;
  description: string;
  isSubmitted: boolean;
}

export interface SandboxStepsProps {
  questions: PracticeStudyCaseQuestion[];
  activeIndex: number;
  onStepChange: (index: number) => void;
  disabled?: boolean;
}
