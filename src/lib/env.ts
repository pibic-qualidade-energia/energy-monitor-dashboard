export const BFF_API_BASE_PATH = "/api/backend";

export function resolveRequestOrigin(value?: string): string {
  const candidate = value?.trim() || "http://localhost";
  const url = new URL(candidate);

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("A origem da aplicação deve usar HTTP ou HTTPS.");
  }

  return url.origin;
}
