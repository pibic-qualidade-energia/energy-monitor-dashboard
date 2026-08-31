import { BFF_API_BASE_PATH, resolveRequestOrigin } from "@/lib/env";
import { ApiError } from "./api-error";

export interface RequestOptions extends RequestInit {
  query?: Record<string, string | number | boolean | undefined>;
}

function errorCodeFromStatus(status: number) {
  if (status === 401) return "UNAUTHORIZED";
  if (status === 403) return "FORBIDDEN";
  if (status === 404) return "NOT_FOUND";
  if (status === 422) return "VALIDATION";
  if (status >= 500) return "SERVER";
  return "UNKNOWN";
}

function extractErrorDetail(body: unknown, status: number): string {
  if (body && typeof body === "object" && "detail" in body) {
    const detail = (body as { detail?: unknown }).detail;
    if (typeof detail === "string") return detail;
  }

  return `A API respondeu com status ${status}.`;
}

function currentOrigin(): string {
  return resolveRequestOrigin(typeof window === "undefined" ? undefined : window.location.origin);
}

export class ApiClient {
  async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const url = new URL(`${BFF_API_BASE_PATH}${path}`, currentOrigin());

    Object.entries(options.query ?? {}).forEach(([key, value]) => {
      if (value !== undefined) url.searchParams.set(key, String(value));
    });

    try {
      const response = await fetch(url, {
        ...options,
        credentials: "same-origin",
        headers: {
          Accept: "application/json",
          ...(options.body ? { "Content-Type": "application/json" } : {}),
          ...options.headers,
        },
      });
      const text = await response.text();
      const body: unknown = text ? JSON.parse(text) : undefined;

      if (!response.ok) {
        throw new ApiError(
          errorCodeFromStatus(response.status),
          extractErrorDetail(body, response.status),
          response.status,
          body,
        );
      }

      return body as T;
    } catch (error) {
      if (error instanceof ApiError) throw error;

      throw new ApiError(
        "NETWORK",
        "API indisponível. Verifique a conexão e tente novamente.",
        undefined,
        error,
      );
    }
  }
}

export const apiClient = new ApiClient();
