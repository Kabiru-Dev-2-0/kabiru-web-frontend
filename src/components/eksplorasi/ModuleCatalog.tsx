import SectionHeading from "./SectionHeading";
import ModuleCard from "./ModuleCard";

import type { ExplorationTopic } from "@/data/eksplorasiData";

interface ModuleCatalogProps {
  topics: ExplorationTopic[];
}

export default function ModuleCatalog({ topics }: ModuleCatalogProps) {
  return (
    <section className="flex w-full flex-col gap-[14px]">
      {/* Judul */}
      <SectionHeading title="Modul" />

      {/* Daftar modul */}
      {topics.length === 0 && <p className="text-[#71717A]">Belum ada modul yang tersedia untuk jenjangmu.</p>}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 xl:grid-cols-3">
        {topics.map((topic) => (
          <ModuleCard key={topic.id} topic={topic} />
        ))}
      </div>
    </section>
  );
}
