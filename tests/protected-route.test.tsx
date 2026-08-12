import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute";

const replace = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
  usePathname: () => "/dashboard",
}));

vi.mock("@/features/auth/hooks/use-auth", () => ({
  useAuth: () => ({ session: null, ready: true }),
}));

describe("proteção de rotas", () => {
  it("redireciona visitante sem sessão", async () => {
    render(
      <ProtectedRoute>
        <div>Conteúdo privado</div>
      </ProtectedRoute>,
    );

    await waitFor(() => expect(replace).toHaveBeenCalledWith("/login?next=%2Fdashboard"));
    expect(screen.queryByText("Conteúdo privado")).not.toBeInTheDocument();
  });
});
