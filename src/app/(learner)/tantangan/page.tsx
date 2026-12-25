"use client";

import { useCallback } from "react";

import { useProfile, useStudentProfile } from "@/components/auth/LearnerAuthGuard";
import DashboardWidgets from "@/components/dashboard/DashboardWidgets";
import LoadStatus from "@/components/eksplorasi/LoadStatus";
import TantanganBoard from "@/components/tantangan/TantanganBoard";
import { useApiData } from "@/hooks/useApiData";
import { normalizeEducationLevel } from "@/services/practice.service";
import { buildTantanganStages, tantanganService } from "@/services/tantangan.service";

export default function TantanganPage() {
  const { educationLevel } = useProfile();
  const level = normalizeEducationLevel(educationLevel);
  const student = useStudentProfile();

  const loadChallenges = useCallback(
    (signal: AbortSignal) => tantanganService.getChallenges(level, signal),
    [level],
  );
  const { data: challenges, failed, retry } = useApiData(loadChallenges);

  const stages = challenges ? buildTantanganStages(challenges, student?.data) : [];
  const initialStage =
    stages.find((stage) => stage.missions.length > 0)?.key ?? "bronze";

  return (
    <div className="grid grid-cols-12 gap-8">
      {/* Kolom Kiri: Daftar Tantangan */}
      <div className="col-span-8">
        {!challenges ? (
          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <LoadStatus label="daftar tantangan" retry={failed ? retry : undefined} />
          </div>
        ) : stages.length === 0 ? (
          <div role="status" className="rounded-2xl border bg-white p-8 text-center text-text-paragraph-75 shadow-sm">
            Belum ada tantangan aktif untuk jenjangmu.
          </div>
        ) : (
          <TantanganBoard stages={stages} initialStage={initialStage} />
        )}
      </div>

      {/* Kolom Kanan: Sidebar Widgets */}
      <DashboardWidgets />
    </div>
  );
}
