import type { ExampleApiMeta, ExampleApiResult } from "@/types/example";

import { getDevActorHeaders } from "./roles";
import { getAccessToken, refreshAccessToken } from "../auth";

/**
 * Tipe query parameter API.
 */
export type ApiQuery = Record<string, string | number | boolean | null | undefined>;

/**
 * Opsi request API.
 */
export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  query?: ApiQuery;
  body?: unknown;
  baseUrl?: string;
  requireAuth?: boolean;
}

/**
 * Custom API Error.
 */
export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
    public readonly details?: unknown,
    public readonly requestId?: string,
  ) {
    super(message);

    this.name = "ApiError";
  }
}

/**
 * Memeriksa apakah data merupakan object.
 */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isApiMeta(value: unknown): value is ExampleApiMeta {
  if (!isRecord(value) || typeof value.requestId !== "string") {
    return false;
  }

  if (value.pagination === undefined) {
    return true;
  }

  const pagination = value.pagination;

  if (!isRecord(pagination)) {
    return false;
  }

  return ["page", "limit", "totalItems", "totalPages"].every((key) => typeof pagination[key] === "number");
}

/**
 * Membentuk URL API.
 *
 * Contoh:
 * buildApiUrl("/learning/materials", {
 *   topicId: "123",
 *   page: 1,
 *   limit: 50,
 * });
 */
export function buildApiUrl(endpoint: string, query?: ApiQuery, baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.trim()): string {
  if (!baseUrl) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL belum dikonfigurasi.");
  }

  const cleanBaseUrl = baseUrl.replace(/\/+$/, "");

  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;

  const url = new URL(`${cleanBaseUrl}${cleanEndpoint}`);

  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value === undefined || value === null) {
        return;
      }

      url.searchParams.set(key, String(value));
    });
  }

  return url.toString();
}

/**
 * Fungsi utama API Request.
 *
 * Mendukung:
 * GET, POST, PUT, PATCH, DELETE.
 */
export async function apiRequest<T>(endpoint: string, options: ApiRequestOptions = {}): Promise<ExampleApiResult<T>> {
  const { query, body: requestBody, headers: customHeaders, baseUrl, requireAuth, ...fetchOptions } = options;

  const url = buildApiUrl(endpoint, query, baseUrl);

  const headers = new Headers(customHeaders);

  // Header default.
  headers.set("Accept", "application/json");

  // // Header development role.
  // const devHeaders = getDevActorHeaders();

  // Object.entries(devHeaders).forEach(([key, value]) => {
  //   if (!headers.has(key)) {
  //     headers.set(key, value);
  //   }
  // });

  let body: BodyInit | undefined;

  if (requestBody !== undefined) {
    const isFormData = typeof FormData !== "undefined" && requestBody instanceof FormData;

    if (isFormData) {
      // Jangan mengatur Content-Type secara manual untuk FormData.
      body = requestBody;
    } else {
      if (!headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
      }

      body = typeof requestBody === "string" ? requestBody : JSON.stringify(requestBody);
    }
  }

  if (requireAuth) {
    let token = getAccessToken();
    if (!token) {
      token = await refreshAccessToken();
    }
    if (!token) {
      throw new ApiError("Sesi tidak ditemukan. Silakan masuk terlebih dahulu.", 401, "UNAUTHENTICATED");
    }
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response = await fetch(url, {
    ...fetchOptions,

    method: fetchOptions.method ?? (requestBody === undefined ? "GET" : "POST"),

    headers,
    body,

    cache: fetchOptions.cache ?? "no-store",
  });

  if (response.status === 401 && requireAuth) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      headers.set("Authorization", `Bearer ${newToken}`);
      response = await fetch(url, {
        ...fetchOptions,
        method: fetchOptions.method ?? (requestBody === undefined ? "GET" : "POST"),
        headers,
        body,
        cache: fetchOptions.cache ?? "no-store",
      });
    }
  }

  // Membaca response.
  const responseText = await response.text();

  let responseData: unknown = null;

  if (responseText) {
    try {
      responseData = JSON.parse(responseText);
    } catch {
      responseData = responseText;
    }
  }

  // Menangani error HTTP.
  if (!response.ok) {
    const root = isRecord(responseData) ? responseData : {};

    const error = isRecord(root.error) ? root.error : {};

    const meta = isRecord(root.meta) ? root.meta : {};

    const message = typeof error.message === "string" ? error.message : `Request gagal dengan status ${response.status}`;

    throw new ApiError(
      message,
      response.status,

      typeof error.code === "string" ? error.code : undefined,

      error.details ?? responseData,

      typeof meta.requestId === "string" ? meta.requestId : undefined,
    );
  }

  // Menangani response 204.
  if (response.status === 204) {
    return {
      status: response.status,
      statusText: response.statusText,
      body: {
        data: undefined,
      },
    };
  }

  // Validasi envelope response.
  if (!isRecord(responseData) || !("data" in responseData) || !isApiMeta(responseData.meta)) {
    throw new ApiError("Format response API tidak sesuai dengan standar envelope.", response.status, "INVALID_RESPONSE", responseData);
  }

  return {
    status: response.status,
    statusText: response.statusText,
    body: {
      data: responseData.data as T,
      meta: responseData.meta,
    },
  };
}
