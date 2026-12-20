import Link from "next/link";

import { Card } from "@/components/ui/Card";
import type { PracticeAlgorithmItemProps } from "@/types/practice";

export default function PracticeAlgorithmItem({ item }: PracticeAlgorithmItemProps) {
  const number = String(item.order).padStart(2, "0");
  const category = item.category ?? "algoritma";

  return (
    <Link href={`/practice/${category}/${item.id}`} className="group block min-w-0" aria-label={`Buka materi ${item.title}`}>
      <Card
        padding={20}
        color="#FFFFFF"
        border={true}
        shadow={false}
        className="w-full !rounded-[14px] !border-2 !border-[#E4E4E7] !shadow-none transition-colors duration-150 group-hover:!border-[#277BC0]"
      >
        <div className="flex min-w-0 items-center gap-[18px]">
          <span className="w-[34px] shrink-0 text-display-3 font-normal leading-7 text-[#606876]">{number}</span>

          <div className="min-w-0 flex-1">
            <h3 className="text-display-4 font-semibold leading-8 text-[#3A3F48] md:text-2xl">{item.title}</h3>

            <p className="mt-2 text-small font-medium leading-relaxed text-[#888E9B]">{item.description}</p>
          </div>
        </div>
      </Card>
    </Link>
  );
}
