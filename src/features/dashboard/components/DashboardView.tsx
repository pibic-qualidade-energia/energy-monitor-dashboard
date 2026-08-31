"use client";

import { useMemo } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/AsyncState";
import { PageHeader } from "@/components/ui/PageHeader";
import ui from "@/components/ui/ui.module.css";
import { DATA_SOURCE } from "@/lib/data-source";
import { useDashboard } from "../hooks/use-dashboard";
import { createComplianceOption, createLineOption } from "./dashboard-chart-options";
import { DashboardContent } from "./DashboardContent";
import { DashboardFilters } from "./DashboardFilters";
import styles from "./dashboard.module.css";

export function DashboardView() {
  const vm = useDashboard();
  const data = vm.state.status === "success" ? vm.state.data : null;
  const lineOption = useMemo(() => createLineOption(data), [data]);
  const complianceOption = useMemo(() => createComplianceOption(data), [data]);

  return (
    <>
      <PageHeader
        title="Visão geral"
        description="Acompanhe o comportamento elétrico dos seus pontos de operação e identifique oscilações relevantes."
        actions={
          <Button variant="primary" onClick={vm.reload}>
            <RefreshCw size={15} />
            Atualizar
          </Button>
        }
      />

      <div className={`${ui.notice} ${styles.demo}`}>
        <span>
          <Badge tone={DATA_SOURCE === "remote" ? "ok" : "warning"}>
            {DATA_SOURCE === "remote" ? "API conectada" : "Modo demonstração"}
          </Badge>{" "}
          {DATA_SOURCE === "remote"
            ? "Os indicadores são carregados da FastAPI por uma camada segura."
            : "Os dados abaixo são mocks compatíveis com o contrato da API."}
        </span>
        <Link href="/api-docs">Ver contrato mapeado</Link>
      </div>

      <DashboardFilters
        devices={vm.devices}
        filters={vm.filters}
        setFilters={vm.setFilters}
        filterError={vm.filterError}
        onClear={vm.clearFilters}
        onApply={vm.applyFilters}
      />

      {vm.state.status === "loading" && <LoadingState label="Consolidando indicadores…" />}
      {vm.state.status === "error" && <ErrorState message={vm.state.error} onRetry={vm.reload} />}
      {vm.state.status === "empty" && (
        <EmptyState description="O dispositivo selecionado ainda não possui medições no período." />
      )}
      {data && (
        <DashboardContent data={data} lineOption={lineOption} complianceOption={complianceOption} />
      )}
    </>
  );
}
