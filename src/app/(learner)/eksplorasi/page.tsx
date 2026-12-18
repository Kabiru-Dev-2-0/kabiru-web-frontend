"use client";

import SectionHeading from "@/components/eksplorasi/SectionHeading";
import ProgressCourseCard from "@/components/eksplorasi/ProgressCourseCard";
import ModuleCatalog from "@/components/eksplorasi/ModuleCatalog";

import { useTopics } from "@/components/eksplorasi/TopicProvider";

export default function EksplorasiPage() {
  const topics = useTopics();
  const started = topics.filter((topic) => (topic.progress?.finished ?? 0) > 0);

  return (
    <div className="-mx-4 -mt-1.5 flex flex-col gap-8">
      {/* PROGRES KAMU */}
      <section className="flex flex-col gap-[14px]">
        <SectionHeading title="Progres Kamu" />

        {started.length > 0 ? (
          <div className="grid max-w-[719.34px] grid-cols-1 gap-[14px] md:grid-cols-2">
            {started.map((topic) => <ProgressCourseCard key={topic.id} topic={topic} />)}
          </div>
        ) : (
          <p className="px-6 py-8 text-center text-lg text-[#71717A]">
            Belum ada materi yang selesai. Pilih modul untuk mulai belajar!
          </p>
        )}
      </section>

      {/* DAFTAR MODUL */}
      <ModuleCatalog topics={topics} />
    </div>
  );
}
