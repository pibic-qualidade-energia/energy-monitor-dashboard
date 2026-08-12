import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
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
    mockAuthService.save(session);
    expect(mockAuthService.current()?.email).toBe("gestor@energialab.com");
  });

  it("não inventa um endpoint remoto de autenticação", async () => {
    await expect(
      remoteAuthService.login({
        email: "gestor@energialab.com",
        password: "energia2026",
      }),
    ).rejects.toThrow(/não oferece autenticação/i);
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
    act(() => result.current.logout());

    expect(mockAuthService.current()).toBeNull();
    expect(replace).toHaveBeenCalledWith("/login");
  });
});
