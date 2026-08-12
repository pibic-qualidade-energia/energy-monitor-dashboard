"use client";

import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/AsyncState";
import { PageHeader } from "@/components/ui/PageHeader";
import ui from "@/components/ui/ui.module.css";
import { formatDateTimeBR, formatFrequency, formatVoltage } from "@/utils/formatters";
import { useMonitoringMeasurements } from "../hooks/use-monitoring-data";
import { MonitoringDataState } from "./MonitoringDataState";
import styles from "./monitoring.module.css";

export function AnomaliesView() {
  const { state, reload } = useMonitoringMeasurements();

  return (
    <>
      <PageHeader
        title="Anomalias"
        description="Comportamentos estatisticamente diferentes do padrão esperado."
      />
      <div className={styles.riskNote}>
        O indicador sinaliza comportamento diferente, mas não determina uma falha específica nem
        prevê interrupção do fornecimento.
      </div>
      <div style={{ marginTop: 14 }}>
        <MonitoringDataState
          state={state}
          emptyDescription="Não há medições disponíveis para avaliar anomalias."
          onRetry={reload}
        >
          {(measurements) => {
            const anomalies = measurements.filter((item) => item.anomaly_status === "anomaly");

            if (anomalies.length === 0) {
              return <EmptyState description="Nenhuma anomalia foi identificada no período." />;
            }

            return (
              <Card>
                <div className={ui.tableWrap}>
                  <table className={ui.table}>
                    <thead>
                      <tr>
                        <th>Data</th>
                        <th>Dispositivo</th>
                        <th>Tensão</th>
                        <th>Frequência</th>
                        <th>Status</th>
                        <th>Recomendação</th>
                      </tr>
                    </thead>
                    <tbody>
                      {anomalies.map((item) => (
                        <tr key={item.id}>
                          <td>{formatDateTimeBR(item.measured_at)}</td>
                          <td>{item.device_id}</td>
                          <td>{formatVoltage(item.voltage_rms)}</td>
                          <td>{formatFrequency(item.frequency_hz)}</td>
                          <td>
                            <Badge tone="critical">Anomalia</Badge>
                          </td>
                          <td>Acompanhar próximas medições</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            );
          }}
        </MonitoringDataState>
      </div>
    </>
  );
}
