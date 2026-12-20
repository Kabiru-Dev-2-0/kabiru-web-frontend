import Link from "next/link";
import type { ExplorationMaterial } from "@/data/eksplorasiData";

export default function LessonItem({ material }: { material: ExplorationMaterial }) {
  const { topicId, number, title, description, progress } = material;
  return (
    <Link
      href={`/belajar/${encodeURIComponent(topicId)}#journey-section-${encodeURIComponent(topicId)}`}
      className="box-border flex min-h-[98px] w-full items-center gap-[18px] rounded-[14px] border-2 border-[#E4E4E7] bg-white px-6 py-5 hover:border-primary-default"
    >
      {/* Nomor */}
      <span className="w-6 shrink-0 font-['Encode_Sans'] text-2xl font-normal leading-7 text-[#52525B]">{String(number).padStart(2, "0")}</span>

      {/* Informasi materi */}
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <h3 className="font-['Encode_Sans'] text-xl font-semibold leading-8 text-[#3F3F46]">{title}</h3>

        {description && <p className="font-['Encode_Sans'] text-sm font-medium leading-[18px] text-[#71717A]">{description}</p>}
        {progress && progress.total > 0 && (
          <span className="text-sm font-semibold text-primary-default">{progress.finished}/{progress.total} latihan selesai</span>
        )}
      </div>
    </Link>
  );
}
