import { API_BASE_URL } from "@/lib/env";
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

export class ApiClient {
  constructor(private readonly baseUrl: string) {}

  async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const url = new URL(path, this.baseUrl);

    Object.entries(options.query ?? {}).forEach(([key, value]) => {
      if (value !== undefined) {
        url.searchParams.set(key, String(value));
      }
    });

    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          ...options.headers,
        },
      });

      if (!response.ok) {
        const body: unknown = await response.json().catch(() => undefined);
        throw new ApiError(
          errorCodeFromStatus(response.status),
          `A API respondeu com status ${response.status}.`,
          response.status,
          body,
        );
      }

      return response.json() as Promise<T>;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }

      throw new ApiError(
        "NETWORK",
        "API indisponível. Verifique sua conexão e tente novamente.",
        undefined,
        error,
      );
    }
  }
}

// A URL é pública; chaves administrativas nunca devem ser incluídas no bundle.
export const apiClient = new ApiClient(API_BASE_URL);
