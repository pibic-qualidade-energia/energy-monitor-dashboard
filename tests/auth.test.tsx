import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resolveLoginRedirect, validateLogin } from "@/features/auth/components/LoginForm";
import { AuthProvider, useAuth } from "@/features/auth/hooks/use-auth";
import { mockAuthService, remoteAuthService } from "@/features/auth/services/auth.service";

const replace = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
  usePathname: () => "/dashboard",
  useSearchParams: () => new URLSearchParams(),
}));

describe("autenticação simulada", () => {
  beforeEach(() => {
    sessionStorage.clear();
    replace.mockClear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("valida e-mail e senha", () => {
    expect(validateLogin("invalido", "123")).toMatch(/e-mail/);
    expect(validateLogin("gestor@energialab.com", "energia2026")).toBeNull();
  });

  it("aceita apenas redirecionamentos internos após o login", () => {
    expect(resolveLoginRedirect("/measurements")).toBe("/measurements");
    expect(resolveLoginRedirect("https://example.com")).toBe("/dashboard");
    expect(resolveLoginRedirect("//example.com")).toBe("/dashboard");
  });

  it("cria uma sessão compatível com perfis", async () => {
    const session = await mockAuthService.login({
      email: "gestor@energialab.com",
      password: "energia2026",
    });

    expect(session.role).toBe("owner");
    expect((await mockAuthService.current())?.email).toBe("gestor@energialab.com");
  });

  it("autentica o modo remoto somente pelo BFF", async () => {
    const remoteSession = {
      id: "configured-user",
      name: "Gestor",
      email: "gestor@energialab.com",
      role: "owner" as const,
      expiresAt: Date.now() + 60_000,
    };
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(remoteSession), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      remoteAuthService.login({
        email: "gestor@energialab.com",
        password: "energia2026",
      }),
    ).resolves.toEqual(remoteSession);
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/auth/login",
      expect.objectContaining({ method: "POST", credentials: "same-origin" }),
    );
  });

  it("remove a sessão no logout", async () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <AuthProvider>{children}</AuthProvider>
    );
    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await result.current.login({
        email: "gestor@energialab.com",
        password: "energia2026",
      });
    });
    await act(async () => result.current.logout());

    expect(await mockAuthService.current()).toBeNull();
    expect(replace).toHaveBeenCalledWith("/login");
  });
});
