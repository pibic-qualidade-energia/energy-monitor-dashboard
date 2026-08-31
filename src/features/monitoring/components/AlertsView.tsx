"use client";

import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/AsyncState";
import { PageHeader } from "@/components/ui/PageHeader";
import ui from "@/components/ui/ui.module.css";
import { formatDateTimeBR } from "@/utils/formatters";
import { useMonitoringMeasurements } from "../hooks/use-monitoring-data";
import { MonitoringDataState } from "./MonitoringDataState";

export function AlertsView() {
  const { state, reload } = useMonitoringMeasurements();

  return (
    <>
      <PageHeader
        title="Alertas e eventos"
        description="Ocorrências locais derivadas dos estados retornados pela API."
      />
      <div className={ui.notice}>
        A API anexada não possui endpoints de alertas, e-mail ou WhatsApp. Esta tela deriva eventos
        das medições disponíveis; notificações reais exigirão serviço próprio no backend.
      </div>
      <MonitoringDataState
        state={state}
        emptyDescription="Não há medições disponíveis para gerar eventos."
        onRetry={reload}
      >
        {(measurements) => {
          const alerts = measurements
            .filter(
              (item) => item.voltage_status !== "adequate" || item.frequency_status !== "adequate",
            )
            .slice(0, 12);

          if (alerts.length === 0) {
            return <EmptyState description="Nenhum alerta foi identificado no período." />;
          }

          return (
            <Card>
              <div className={ui.tableWrap}>
                <table className={ui.table}>
                  <thead>
                    <tr>
                      <th>Data</th>
                      <th>Dispositivo</th>
                      <th>Evento</th>
                      <th>Severidade</th>
                      <th>Origem</th>
                    </tr>
                  </thead>
                  <tbody>
                    {alerts.map((item) => {
                      const isCritical = item.voltage_status === "critical";
                      const event =
                        item.frequency_status === "out_of_range"
                          ? "Frequência fora da faixa"
                          : "Oscilação de tensão";

                      return (
                        <tr key={item.id}>
                          <td>{formatDateTimeBR(item.measured_at)}</td>
                          <td>{item.device_id}</td>
                          <td>{event}</td>
                          <td>
                            <Badge tone={isCritical ? "critical" : "warning"}>
                              {isCritical ? "Crítico" : "Atenção"}
                            </Badge>
                          </td>
                          <td>Regra local demonstrativa</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          );
        }}
      </MonitoringDataState>
    </>
  );
}
