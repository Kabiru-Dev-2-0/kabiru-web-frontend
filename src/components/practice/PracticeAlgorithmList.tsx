import PracticeAlgorithmItem from "./PracticeAlgorithmItem";

import type { PracticeAlgorithmListProps } from "@/types/practice";

export default function PracticeAlgorithmList({ topics }: PracticeAlgorithmListProps) {
  return (
    <div className="flex flex-col gap-[14px]">
      {topics.map((item) => (
        <PracticeAlgorithmItem key={item.id} item={item} />
      ))}
    </div>
  );
}
