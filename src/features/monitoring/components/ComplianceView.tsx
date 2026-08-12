"use client";

import type { EChartsOption } from "echarts";
import { AlertTriangle, CheckCircle2, RefreshCw } from "lucide-react";
import { EChart } from "@/components/charts/EChart";
import { Card } from "@/components/ui/Card";
import { MetricCard } from "@/components/ui/MetricCard";
import { PageHeader } from "@/components/ui/PageHeader";
import ui from "@/components/ui/ui.module.css";
import { useMonitoringMeasurements } from "../hooks/use-monitoring-data";
import { MonitoringDataState } from "./MonitoringDataState";
import styles from "./monitoring.module.css";

export function ComplianceView() {
  const { state, reload } = useMonitoringMeasurements();

  return (
    <>
      <PageHeader
        title="Conformidade"
        description="Visão operacional dos critérios de tensão e frequência calculados pela API."
      />
      <div className={`${ui.notice} ${ui.noticeWarning}`}>
        Esta classificação tem finalidade experimental e acadêmica. Não substitui equipamentos
        homologados nem laudos técnicos oficiais.
      </div>
      <MonitoringDataState
        state={state}
        emptyDescription="Não há medições para calcular a conformidade."
        onRetry={reload}
      >
        {(measurements) => {
          const adequate = measurements.filter((item) => item.voltage_status === "adequate").length;
          const precarious = measurements.filter(
            (item) => item.voltage_status === "precarious",
          ).length;
          const critical = measurements.filter((item) => item.voltage_status === "critical").length;
          const frequencyOutOfRange = measurements.filter(
            (item) => item.frequency_status === "out_of_range",
          ).length;
          const percentage = (count: number) =>
            `${((count / measurements.length) * 100).toFixed(1)}%`;
          const option: EChartsOption = {
            tooltip: { trigger: "item" },
            legend: { bottom: 0 },
            series: [
              {
                type: "pie",
                radius: ["48%", "72%"],
                data: [
                  {
                    name: "Adequada",
                    value: adequate,
                    itemStyle: { color: "#16a36a" },
                  },
                  {
                    name: "Precária",
                    value: precarious,
                    itemStyle: { color: "#e88c18" },
                  },
                  {
                    name: "Crítica",
                    value: critical,
                    itemStyle: { color: "#e2494f" },
                  },
                ],
              },
            ],
          };

          return (
            <>
              <div className={`${ui.grid} ${ui.metrics}`}>
                <MetricCard
                  label="Adequadas"
                  value={percentage(adequate)}
                  state={`${adequate} leituras`}
                  icon={CheckCircle2}
                />
                <MetricCard
                  label="Precárias"
                  value={percentage(precarious)}
                  state={`${precarious} leituras`}
                  icon={AlertTriangle}
                />
                <MetricCard
                  label="Críticas"
                  value={percentage(critical)}
                  state={`${critical} leituras`}
                  icon={AlertTriangle}
                />
                <MetricCard
                  label="Fora da frequência"
                  value={`${frequencyOutOfRange}`}
                  state="Ocorrências"
                  icon={RefreshCw}
                />
              </div>
              <Card className={ui.section}>
                <div className={ui.sectionHeader}>
                  <div>
                    <h2>Distribuição das classificações</h2>
                    <p>Leituras individuais no período demonstrativo</p>
                  </div>
                </div>
                <EChart
                  className={styles.chart}
                  option={option}
                  ariaLabel="Distribuição de conformidade da tensão"
                />
              </Card>
            </>
          );
        }}
      </MonitoringDataState>
    </>
  );
}
