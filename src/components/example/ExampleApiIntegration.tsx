"use client";

import { useEffect, useState } from "react";

import { AlertCircle, BookOpen, CalendarClock, CheckCircle2, FileText, LoaderCircle, Target } from "lucide-react";

import { Card } from "@/components/ui/Card";

import { ApiError, buildApiUrl } from "@/lib/api/client";

import API_ROUTES from "@/lib/api/route";

import { exampleService } from "@/services/example.service";

import type { ExampleApiResult, ExampleMaterial } from "@/types/example";

/**
 * Parameter request API.
 */
const REQUEST_PARAMS = {
  topicId: "11111111-1111-4111-8111-111111111201",
  page: 1,
  limit: 50,
};

/**
 * Format tanggal menjadi bahasa Indonesia.
 */
function formatDate(dateString: string): string {
  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return dateString;
  }

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(date);
}

/**
 * Komponen kartu materi.
 */
function MaterialCard({ material }: { material: ExampleMaterial }) {
  const isPublished = material.status === "published";

  return (
    <Card padding={24} shadow className="space-y-5">
      {/* Header Materi */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-text-paragraph-75">Materi {String(material.number).padStart(2, "0")}</p>

          <h3 className="text-lg font-bold leading-7 text-text-heading">{material.title}</h3>
        </div>

        <span className={["rounded-full px-3 py-1 text-xs font-semibold capitalize", isPublished ? "bg-[#E7F8F1] text-[#00AB72]" : "bg-[#FFF3DD] text-[#D68A00]"].join(" ")}>{material.status}</span>
      </div>

      {/* Deskripsi */}
      <p className="text-sm leading-6 text-text-paragraph">{material.description}</p>

      <div className="h-px bg-border-surface" />

      {/* Capaian Pembelajaran */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Target size={18} className="shrink-0 text-primary-default" />

          <h4 className="text-sm font-bold text-text-heading">Capaian Pembelajaran</h4>
        </div>

        <p className="pl-[26px] text-sm leading-6 text-text-paragraph">{material.learningOutcome}</p>
      </div>

      {/* Ringkasan */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <BookOpen size={18} className="shrink-0 text-primary-default" />

          <h4 className="text-sm font-bold text-text-heading">Ringkasan Materi</h4>
        </div>

        <p className="pl-[26px] text-sm leading-6 text-text-paragraph">{material.summary}</p>
      </div>

      {/* Informasi Tambahan */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-surface pt-4">
        <div className="flex items-center gap-2 text-sm text-text-paragraph">
          <FileText size={17} className="text-primary-default" />

          <span>{material.publishedTestCount} tes tersedia</span>
        </div>

        <div className="flex items-center gap-2 text-xs text-text-paragraph-75">
          <CalendarClock size={16} />

          <span>{formatDate(material.updatedAt)}</span>
        </div>
      </div>
    </Card>
  );
}

export default function ExampleApiIntegration() {
  const [response, setResponse] = useState<ExampleApiResult<ExampleMaterial[]> | null>(null);

  const [isLoading, setIsLoading] = useState(true);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  /**
   * Membentuk URL request yang digunakan.
   */
  const requestUrl = buildApiUrl(API_ROUTES.learningMaterials, REQUEST_PARAMS);

  /**
   * Fetch otomatis ketika halaman dibuka.
   */
  useEffect(() => {
    const controller = new AbortController();

    async function fetchMaterials() {
      setIsLoading(true);
      setErrorMessage(null);

      try {
        const result = await exampleService.getMaterials(REQUEST_PARAMS, controller.signal);

        if (controller.signal.aborted) return;

        setResponse(result);
      } catch (error) {
        if (controller.signal.aborted) return;

        if (error instanceof ApiError) {
          setErrorMessage(`${error.message} (HTTP ${error.status})`);
        } else {
          setErrorMessage(error instanceof Error ? error.message : "Gagal mengambil data materi.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void fetchMaterials();

    return () => {
      controller.abort();
    };
  }, []);

  const materials = response?.body.data ?? [];

  const pagination = response?.body.meta?.pagination;

  const requestId = response?.body.meta?.requestId;

  return (
    <div className="space-y-6">
      {/* Informasi Endpoint */}
      <Card padding={24} shadow className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-text-heading">Learning Materials</h2>

            <p className="text-sm text-text-paragraph">Daftar materi pembelajaran dari API Gateway Kabiru.</p>
          </div>

          {response && (
            <span className="flex items-center gap-2 rounded-full bg-[#E7F8F1] px-3 py-1 text-xs font-semibold text-[#00AB72]">
              <CheckCircle2 size={15} />
              HTTP {response.status} {response.statusText}
            </span>
          )}
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-text-paragraph-75">API ENDPOINT</p>

          <div className="rounded-lg bg-[#F5F7FA] p-4">
            <p className="break-all font-mono text-xs leading-6 text-[#2370AF]">{requestUrl}</p>
          </div>
        </div>
      </Card>

      {/* Loading State */}
      {isLoading && (
        <Card padding={32} className="flex flex-col items-center justify-center gap-3">
          <LoaderCircle size={32} className="animate-spin text-primary-default" />

          <p className="text-sm font-semibold text-text-heading">Mengambil data materi...</p>

          <p className="text-xs text-text-paragraph-75">Menghubungkan frontend dengan API Gateway.</p>
        </Card>
      )}

      {/* Error State */}
      {!isLoading && errorMessage && (
        <Card padding={24} className="space-y-3 border-[#FC565E]">
          <div className="flex items-center gap-2 text-[#E42831]">
            <AlertCircle size={22} />

            <h3 className="font-bold">Gagal Mengambil Data</h3>
          </div>

          <p className="text-sm leading-6 text-text-paragraph">{errorMessage}</p>

          <p className="text-xs leading-5 text-text-paragraph-75">Periksa koneksi API Gateway, konfigurasi CORS, dan ketersediaan endpoint.</p>
        </Card>
      )}

      {/* Success State */}
      {!isLoading && response && (
        <div className="space-y-5">
          {/* Ringkasan Data */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Card padding={20} shadow>
              <p className="text-xs text-text-paragraph-75">Total Materi</p>

              <p className="mt-2 text-2xl font-bold text-text-heading">{pagination?.totalItems ?? materials.length}</p>
            </Card>

            <Card padding={20} shadow>
              <p className="text-xs text-text-paragraph-75">Halaman</p>

              <p className="mt-2 text-2xl font-bold text-text-heading">
                {pagination?.page ?? REQUEST_PARAMS.page}
                {" / "}
                {pagination?.totalPages ?? 1}
              </p>
            </Card>

            <Card padding={20} shadow>
              <p className="text-xs text-text-paragraph-75">Limit Data</p>

              <p className="mt-2 text-2xl font-bold text-text-heading">{pagination?.limit ?? REQUEST_PARAMS.limit}</p>
            </Card>
          </div>

          {/* Daftar Materi */}
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-bold text-text-heading">Daftar Materi Pembelajaran</h2>

              <p className="mt-1 text-sm text-text-paragraph">{materials.length} materi berhasil diperoleh dari API.</p>
            </div>

            {materials.length > 0 ? (
              materials.map((material) => <MaterialCard key={material.id} material={material} />)
            ) : (
              <Card padding={28}>
                <p className="text-center text-sm text-text-paragraph">Belum terdapat materi untuk topik ini.</p>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
