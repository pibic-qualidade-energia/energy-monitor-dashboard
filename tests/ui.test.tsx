import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Activity } from "lucide-react";
import { MetricCard } from "@/components/ui/MetricCard";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/AsyncState";

describe("componentes de interface", () => {
  it("exibe card com unidade, estado e atualização", () => {
    render(
      <MetricCard
        label="Tensão"
        value="220,00"
        unit="V"
        state="Adequada"
        updatedAt="agora"
        icon={Activity}
      />,
    );

    expect(screen.getByText("Tensão")).toBeInTheDocument();
    expect(screen.getByText("Adequada")).toBeInTheDocument();
  });

  it("trata loading, erro e ausência de dados", () => {
    const { rerender } = render(<LoadingState />);
    expect(screen.getByRole("status")).toBeInTheDocument();

    rerender(<ErrorState message="API indisponível" />);
    expect(screen.getByRole("alert")).toHaveTextContent("API indisponível");

    rerender(<EmptyState description="Sem medições" />);
    expect(screen.getByText("Sem medições")).toBeInTheDocument();
  });
});
