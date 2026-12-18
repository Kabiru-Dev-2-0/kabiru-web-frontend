import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { moduleBackgrounds, type ExplorationTopic } from "@/data/eksplorasiData";

export default function ModuleCard({ topic }: { topic: ExplorationTopic }) {
  const [imageFailed, setImageFailed] = useState(false);
  const cover = topic.coverAsset?.storagePath;
  const background = moduleBackgrounds[Math.max(0, topic.number - 1) % moduleBackgrounds.length];

  return (
    <article className="box-border flex min-w-0 flex-col items-center gap-4 rounded-[14px] border border-[#F4F4F5] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
      <div className="relative grid h-[213px] w-full shrink-0 place-items-center overflow-hidden rounded-[14px]" style={{ background }}>
        {cover?.startsWith("https://") && !imageFailed ? (
          <Image src={cover} alt="" fill unoptimized onError={() => setImageFailed(true)} className="object-cover" />
        ) : (
          <BookOpen size={64} strokeWidth={1.5} className="text-white/90" aria-hidden />
        )}
      </div>

      <div className="flex min-h-[110px] w-full flex-1 flex-col px-3 pt-3">
        <p className="font-['Encode_Sans'] text-xs font-bold leading-4 text-[#11181C]/60">MODUL {topic.number} · {topic.subjectName}</p>
        <p className="font-['Encode_Sans'] text-xs font-medium leading-4 text-[#11181C]/50">{topic.publishedMaterialCount} materi</p>
        <h3 className="mt-2 font-['Encode_Sans'] text-2xl font-bold leading-8 text-[#11181C]">{topic.title}</h3>
      </div>

      <div className="flex min-h-[58px] w-full items-center justify-between gap-2 border-t border-[rgba(17,17,17,0.15)] px-3 py-3">
        <p className="line-clamp-2 max-w-[182px] font-['Encode_Sans'] text-xs font-medium leading-4 text-[#11181C]">{topic.description}</p>
        <Link
          href={`/eksplorasi/${encodeURIComponent(topic.id)}`}
          aria-label={`Lihat Modul ${topic.title}`}
          className="inline-flex h-[34px] shrink-0 items-center justify-center rounded-lg bg-[#3674B5] px-3 text-sm font-semibold leading-[18px] text-white no-underline shadow-[0_3px_0_#205994] transition-transform hover:-translate-y-0.5"
        >
          Lihat Modul
        </Link>
      </div>
    </article>
  );
}
