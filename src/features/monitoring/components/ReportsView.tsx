"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import ui from "@/components/ui/ui.module.css";
import { useMonitoringDevices } from "../hooks/use-monitoring-data";
import { MonitoringDataState } from "./MonitoringDataState";
import styles from "./monitoring.module.css";

const reportSections = [
  "Gráficos principais",
  "Anomalias",
  "Alertas e eventos",
  "Tabela de medições",
];

export function ReportsView() {
  const [ready, setReady] = useState(false);
  const { state, reload } = useMonitoringDevices();

  return (
    <>
      <PageHeader
        title="Relatórios"
        description="Monte um resumo técnico para análise interna e documentação acadêmica."
      />
      <div className={`${ui.grid} ${ui.twoColumns}`}>
        <MonitoringDataState
          state={state}
          emptyDescription="Não há dispositivos disponíveis para gerar um relatório."
          onRetry={reload}
        >
          {(devices) => (
            <Card className={ui.section}>
              <div className={styles.formGrid}>
                <div className={ui.field}>
                  <label htmlFor="report-device">Dispositivo</label>
                  <select id="report-device" className={ui.select}>
                    {devices.map((device) => (
                      <option key={device.device_id} value={device.device_id}>
                        {device.name ?? device.device_id}
                      </option>
                    ))}
                  </select>
                </div>
                <div className={ui.field}>
                  <label htmlFor="report-period">Período</label>
                  <select id="report-period" className={ui.select}>
                    <option>Últimos 7 dias</option>
                  </select>
                </div>
              </div>
              {reportSections.map((label) => (
                <label className={styles.check} key={label}>
                  <input type="checkbox" defaultChecked />
                  <span>{label}</span>
                </label>
              ))}
              <Button variant="primary" onClick={() => setReady(true)}>
                Gerar pré-visualização
              </Button>
              {ready && (
                <p role="status">
                  Pré-visualização preparada. <Link href="/reports/preview">Abrir relatório</Link>
                </p>
              )}
            </Card>
          )}
        </MonitoringDataState>
        <Card className={ui.section}>
          <h2>Uso responsável</h2>
          <p className={styles.prose}>
            O relatório consolida medições e classificações existentes. Ele não representa um laudo
            técnico nem uma previsão de falha.
          </p>
        </Card>
      </div>
    </>
  );
}
