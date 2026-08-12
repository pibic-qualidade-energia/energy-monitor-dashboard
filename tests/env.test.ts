import { describe, expect, it } from "vitest";
import { resolveApiBaseUrl } from "@/lib/env";

describe("variáveis de ambiente públicas", () => {
  it("usa localhost quando a URL não foi configurada", () => {
    expect(resolveApiBaseUrl()).toBe("http://localhost:8000");
  });

  it("aceita apenas URLs HTTP ou HTTPS", () => {
    expect(resolveApiBaseUrl("https://api.example.com/")).toBe("https://api.example.com");
    expect(() => resolveApiBaseUrl("javascript:alert(1)")).toThrow(/http ou https/);
  });

  it("rejeita valores que não são URLs absolutas", () => {
    expect(() => resolveApiBaseUrl("api-local")).toThrow(/URL absoluta válida/);
  });
});
