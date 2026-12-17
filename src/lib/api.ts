/**
 * Thin API client untuk request ke backend api-gateway.
 * Gunakan fungsi ini di Server Components (tidak ada browser API).
 */

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3000/v1";

export interface ApiResponse<T> {
  data: T;
  meta: {
    requestId: string;
    pagination?: {
      page: number;
      limit: number;
      totalItems: number;
      totalPages: number;
    };
  };
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${API_BASE}${path}`;
  const res = await fetch(url, {
    ...init,
    next: { revalidate: 60 }, // ISR 60 detik untuk data kurikulum
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`API ${path} failed ${res.status}: ${text}`);
  }

  const json = (await res.json()) as ApiResponse<T>;
  return json.data;
}

// ===================== Learning API =====================

export interface SubjectItem {
  id: string;
  educationLevelId: string;
  educationLevelCode: string;
  name: string;
  publishedTopicCount: number;
}

export interface TopicItem {
  id: string;
  subjectId: string;
  subjectName: string;
  number: number;
  title: string;
  description: string | null;
  status: string;
  publishedMaterialCount: number;
}

/** Ambil semua subject per jenjang (mis. level=SMA). */
export async function fetchSubjects(level = "SMA"): Promise<SubjectItem[]> {
  return apiFetch<SubjectItem[]>(`/learning/subjects?level=${level}`);
}

/** Ambil semua topic per jenjang dengan pagination. */
export async function fetchTopics(
  level = "SMA",
  subjectId?: string,
  page = 1,
  limit = 50,
): Promise<TopicItem[]> {
  const params = new URLSearchParams({ level, page: String(page), limit: String(limit) });
  if (subjectId) params.set("subjectId", subjectId);
  return apiFetch<TopicItem[]>(`/learning/topics?${params.toString()}`);
}
