"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useProfile } from "@/components/auth/LearnerAuthGuard";
import AIBanner from "@/components/dashboard/AiBanner";
import DashboardWidgets from "@/components/dashboard/DashboardWidgets";
import ModuleSection from "@/components/dashboard/ModuleSection";
import { ApiError } from "@/lib/api/client";
import { fetchDashboard } from "@/lib/dashboard";
import type { DashboardApiResponse } from "@/types/dashboard";

type DashboardContent = Pick<
  DashboardApiResponse,
  "aiBanner" | "inProgressSection" | "completedSection"
>;

export default function Dashboard() {
  const router = useRouter();
  const pathname = usePathname();
  const profile = useProfile();
  const [data, setData] = useState<DashboardContent | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);

    try {
      const result = await fetchDashboard(profile.educationLevel);
      setData(result);
    } catch (error) {
      const status = error instanceof ApiError ? error.status : 500;
      if (status === 401) {
        router.replace("/401");
      } else if (status === 404) {
        router.replace("/404");
      } else {
        router.replace(`/500?from=${encodeURIComponent(pathname)}`);
      }
    } finally {
      setIsLoading(false);
    }
  }, [pathname, profile.educationLevel, router]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const { aiBanner, inProgressSection, completedSection } = data ?? {};

  return (
    <div className="grid grid-cols-12 gap-8">
      {/* Kolom Kiri: Konten Pembelajaran Utama */}
      <div className="col-span-8 space-y-8">
        <AIBanner data={aiBanner} />

        <hr className="border-border-surface" />

        {/* Section: Sedang Dipelajari */}
        <ModuleSection
          title={inProgressSection?.title ?? "Sedang Dipelajari"}
          icon={<Image src="/icons/book-star.svg" alt="Book Star" width={32} height={32} />}
          iconBgColor="bg-transparent"
          modules={inProgressSection?.modules ?? []}
          loading={isLoading}
          progressVariant="warning"
          progressColor="#F5A524"
        />

        <hr className="border-border-surface" />

        {/* Section: Selesai Dipelajari */}
        <ModuleSection
          title={completedSection?.title ?? "Selesai Dipelajari"}
          icon={<Image src="/icons/certificate.svg" alt="Certificate" width={32} height={32} />}
          iconBgColor="bg-transparent"
          modules={completedSection?.modules ?? []}
          emptyMessage={
            completedSection?.emptyMessage ??
            "Belum ada modul yang selesai kamu pelajari. Ayo selesaikan modul pertamamu!"
          }
          loading={isLoading}
          progressVariant="success"
        />
      </div>

      {/* Kolom Kanan: Sidebar Widgets */}
      <DashboardWidgets />
    </div>
  );
}
