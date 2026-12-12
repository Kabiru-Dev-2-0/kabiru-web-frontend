import Link from "next/link";
import { Card } from "@/components/ui/Card";
import ProgrammingLanguageIcon from "./ProgrammingLanguageIcon";
import type { PracticeLanguageItemProps } from "@/types/practice";
import { ProgressBar } from "../ui/ProgressBar";

export default function PracticeLanguageItem({ item }: PracticeLanguageItemProps) {
  const isInProgress = item.status === "in-progress";

  return (
    <Link href={`/practice/pemrograman/${item.id}`} className="group block min-w-0" aria-label={`Buka materi ${item.name}`}>
      <Card
        padding={20}
        color="#FFFFFF"
        border={true}
        shadow={false}
        className="w-full !rounded-[14px] !border-2 !border-[#E4E4E7] !shadow-none transition-colors duration-150 group-hover:!border-[#277BC0]"
      >
        <div className="flex min-w-0 items-center gap-[18px]">
          <ProgrammingLanguageIcon icon={item.icon} />

          <div className="min-w-0 flex-1">
            <h3 className="text-small font-medium leading-8 text-[#3A3F48] md:text-2xl">{item.name}</h3>

            <p className={["text-small font-medium", isInProgress ? "text-[#277BC0]" : "text-[#888E9B]"].join(" ")}>{item.statusLabel}</p>
          </div>

          <div className="hidden w-[293px] max-w-[40%] shrink-0 flex-col justify-end gap-[9px] sm:flex">
            <ProgressBar value={item.progress} variant="primary" size="xl" showPercentage={false} width="100%" />

            <div className="flex justify-between text-[9px] text-[#606876]">
              <span>{item.progress}%</span>
              <span>
                {item.completedMaterials}/{item.totalMaterials}
              </span>
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
}
