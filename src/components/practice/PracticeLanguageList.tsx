import PracticeLanguageItem from "./PracticeLanguageItem";

import type { PracticeLanguageListProps } from "@/types/practice";

export default function PracticeLanguageList({ languages }: PracticeLanguageListProps) {
  return (
    <div className="flex flex-col gap-[14px]">
      {languages.map((item) => (
        <PracticeLanguageItem key={item.id} item={item} />
      ))}
    </div>
  );
}
