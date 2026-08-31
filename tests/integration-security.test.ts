import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { POST as login } from "@/app/api/auth/login/route";
import { GET as proxyGet, isAllowedBackendRoute } from "@/app/api/backend/[...path]/route";
import type { UserSession } from "@/features/auth/types";
import { createSessionToken, verifySessionToken } from "@/lib/server/session";

describe("segurança da integração", () => {
  const secret = "test-session-secret-with-at-least-32-characters";
  const session: UserSession = {
    id: "user-1",
    name: "Gestor",
    email: "gestor@example.com",
    role: "owner",
    expiresAt: Date.now() + 60_000,
  };

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("assina, valida e rejeita alteração do token de sessão", () => {
    const token = createSessionToken(session, secret);
    expect(verifySessionToken(token, secret)).toEqual(session);
    expect(verifySessionToken(`${token}alterado`, secret)).toBeNull();
  });

  it("encaminha somente métodos e caminhos administrativos conhecidos", () => {
    expect(isAllowedBackendRoute("GET", "api/v1/devices")).toBe(true);
    expect(isAllowedBackendRoute("POST", "api/v1/devices")).toBe(true);
    expect(isAllowedBackendRoute("POST", "api/v1/measurements")).toBe(false);
    expect(isAllowedBackendRoute("GET", "api/v1/openapi.json")).toBe(false);
    expect(isAllowedBackendRoute("GET", "api/v1/devices/id/extra")).toBe(false);
  });

  it("autentica pelo BFF e injeta a chave administrativa somente no servidor", async () => {
    vi.stubEnv("AUTH_SESSION_SECRET", secret);
    vi.stubEnv("AUTH_USER_EMAIL", "gestor@example.com");
    vi.stubEnv("AUTH_USER_PASSWORD", "senha-de-teste");
    vi.stubEnv("AUTH_USER_NAME", "Gestor");
    vi.stubEnv("BACKEND_API_URL", "http://api.internal:8000");
    vi.stubEnv("BACKEND_ADMIN_API_KEY", "server-only-admin-key");

    const loginResponse = await login(
      new NextRequest("http://localhost/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "gestor@example.com",
          password: "senha-de-teste",
        }),
      }),
    );
    const sessionCookie = loginResponse.headers.get("set-cookie")?.split(";", 1)[0];

    expect(loginResponse.status).toBe(200);
    expect(sessionCookie).toContain("energialab.session=");

    const backendFetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ items: [], page: 1, page_size: 20, total: 0 }), {
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", backendFetch);

    const response = await proxyGet(
      new NextRequest("http://localhost/api/backend/api/v1/devices?page=1", {
        headers: { Cookie: sessionCookie ?? "" },
      }),
      { params: Promise.resolve({ path: ["api", "v1", "devices"] }) },
    );

    expect(response.status).toBe(200);
    expect(backendFetch).toHaveBeenCalledOnce();
    const [url, options] = backendFetch.mock.calls[0] as [URL, RequestInit];
    const headers = options.headers as Record<string, string>;

    expect(url.toString()).toBe("http://api.internal:8000/api/v1/devices?page=1");
    expect(headers["X-Admin-Key"]).toBe("server-only-admin-key");
    expect(response.headers.get("X-Admin-Key")).toBeNull();
  });
});
