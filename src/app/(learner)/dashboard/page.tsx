"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import AIBanner from "@/components/dashboard/AiBanner";
import DashboardWidgets from "@/components/dashboard/DashboardWidgets";
import ModuleSection from "@/components/dashboard/ModuleSection";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { fetchDashboard } from "@/lib/dashboard";
import type { DashboardApiResponse } from "@/types/dashboard";

type DashboardContent = Pick<
  DashboardApiResponse,
  "aiBanner" | "inProgressSection" | "completedSection"
>;

export default function Dashboard() {
  const [data, setData] = useState<DashboardContent | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const result = await fetchDashboard();
      setData(result);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat memuat data dashboard.";
      setErrorMessage(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const { aiBanner, inProgressSection, completedSection } = data ?? {};

  return (
    <div className="grid grid-cols-12 gap-8">
      {/* Kolom Kiri: Konten Pembelajaran Utama */}
      <div className="col-span-8 space-y-8">
        {errorMessage && (
          <div className="space-y-3">
            <Alert
              variant="fail"
              title="Gagal memuat data dashboard"
              description={errorMessage}
              width="100%"
            />
            <div>
              <Button variant="primary-outline" onClick={loadDashboard}>
                Coba Lagi
              </Button>
            </div>
          </div>
        )}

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
