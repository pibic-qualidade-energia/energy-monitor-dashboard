"use client";

import Link from "next/link";
import { Printer } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import ui from "@/components/ui/ui.module.css";
import { formatCurrent, formatPowerFactor, formatVoltage } from "@/utils/formatters";
import { useMonitoringMeasurements } from "../hooks/use-monitoring-data";
import { MonitoringDataState } from "./MonitoringDataState";
import styles from "./monitoring.module.css";

export function ReportPreviewView() {
  const { state, reload } = useMonitoringMeasurements();

  return (
    <>
      <div className={styles.noPrint}>
        <PageHeader
          title="Pré-visualização do relatório"
          description="Documento pronto para impressão."
          actions={
            <>
              <Button onClick={() => window.print()}>
                <Printer size={15} aria-hidden="true" />
                Imprimir / PDF
              </Button>
              <Link className={ui.button} href="/reports">
                Editar parâmetros
              </Link>
            </>
          }
        />
      </div>
      <MonitoringDataState
        state={state}
        emptyDescription="Não há medições disponíveis para gerar o relatório."
        onRetry={reload}
      >
        {(measurements) => {
          const latestMeasurement = measurements.at(-1);

          if (!latestMeasurement) {
            return null;
          }

          return (
            <Card className={styles.report}>
              <header className={styles.reportTitle}>
                <Badge tone="neutral">Relatório experimental</Badge>
                <h1>Qualidade da energia elétrica</h1>
                <p>Bancada Laboratório · Período demonstrativo de 7 dias</p>
              </header>
              <h2>Resumo executivo</h2>
              <p className={styles.prose}>
                A plataforma identificou oscilações relevantes que merecem acompanhamento. Nenhuma
                conclusão sobre falha ou queda de energia é feita por este relatório.
              </p>
              <div className={styles.cards}>
                <Card className={ui.section}>
                  <small>Tensão atual</small>
                  <h2>{formatVoltage(latestMeasurement.voltage_rms)}</h2>
                </Card>
                <Card className={ui.section}>
                  <small>Corrente atual</small>
                  <h2>{formatCurrent(latestMeasurement.current_rms)}</h2>
                </Card>
                <Card className={ui.section}>
                  <small>Fator de potência</small>
                  <h2>{formatPowerFactor(latestMeasurement.power_factor)}</h2>
                </Card>
              </div>
              <div className={styles.riskNote}>
                Este relatório foi gerado por uma plataforma experimental de apoio ao monitoramento.
                Os resultados não substituem medições realizadas por equipamentos profissionais
                homologados.
              </div>
            </Card>
          );
        }}
      </MonitoringDataState>
    </>
  );
}
