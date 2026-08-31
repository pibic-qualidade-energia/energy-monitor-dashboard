import { describe, expect, it } from "vitest";
import { resolveDataSource } from "@/lib/data-source";
import { resolveRequestOrigin } from "@/lib/env";
import { resolveBackendApiUrl } from "@/lib/server/backend-config";

describe("configuração da integração", () => {
  it("mantém mocks como modo seguro padrão", () => {
    expect(resolveDataSource()).toBe("mock");
    expect(resolveDataSource("remote")).toBe("remote");
    expect(resolveDataSource("valor-inválido")).toBe("mock");
  });

  it("normaliza a origem usada pelo cliente do BFF", () => {
    expect(resolveRequestOrigin()).toBe("http://localhost");
    expect(resolveRequestOrigin("https://dashboard.example.com/path")).toBe(
      "https://dashboard.example.com",
    );
  });

  it("valida e normaliza a URL interna da FastAPI", () => {
    expect(resolveBackendApiUrl()).toBe("http://localhost:8000");
    expect(resolveBackendApiUrl("https://api.example.com/")).toBe("https://api.example.com");
    expect(() => resolveBackendApiUrl("file:///tmp/api")).toThrow(/HTTP ou HTTPS/);
  });
});
