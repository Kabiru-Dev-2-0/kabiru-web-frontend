/**
 * EXAMPLE API TYPES
 */

/**
 * Pagination metadata.
 */
export interface ExamplePagination {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
}

/**
 * Metadata API.
 */
export interface ExampleApiMeta {
  requestId: string;
  pagination?: ExamplePagination;
}

/**
 * Envelope response API.
 */
export interface ExampleApiResponse<T> {
  data: T;
  meta: ExampleApiMeta;
}

/**
 * Body untuk response HTTP 204 yang tidak memiliki envelope API.
 */
export interface ExampleApiNoContentResponse {
  data: undefined;
  meta?: undefined;
}

/**
 * Hasil request beserta HTTP status.
 */
export interface ExampleApiResult<T> {
  status: number;
  statusText: string;
  body: ExampleApiResponse<T> | ExampleApiNoContentResponse;
}

/**
 * Struktur item Learning Materials.
 */
export interface ExampleMaterial {
  id: string;
  topicId: string;
  number: number;
  title: string;
  description: string;
  learningOutcome: string;
  summary: string;
  coverAsset: string | null;
  status: string;
  publishedTestCount: number;
  updatedAt: string;
}

/**
 * Parameter request daftar materi.
 */
export interface ExampleMaterialsParams {
  topicId: string;
  page?: number;
  limit?: number;
}
