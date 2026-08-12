const DEFAULT_API_BASE_URL = "http://localhost:8000";

export function resolveApiBaseUrl(value?: string): string {
  const candidate = value?.trim() || DEFAULT_API_BASE_URL;
  let url: URL;

  try {
    url = new URL(candidate);
  } catch {
    throw new Error("NEXT_PUBLIC_API_BASE_URL deve ser uma URL absoluta válida.");
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("NEXT_PUBLIC_API_BASE_URL deve usar o protocolo http ou https.");
  }

  return url.toString().replace(/\/$/, "");
}

// A URL é pública. Segredos nunca devem usar o prefixo NEXT_PUBLIC.
export const API_BASE_URL = resolveApiBaseUrl(process.env.NEXT_PUBLIC_API_BASE_URL);
