"use client";

import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { ErrorState, LoadingState } from "@/components/ui/AsyncState";
import { PageHeader } from "@/components/ui/PageHeader";
import ui from "@/components/ui/ui.module.css";
import {
  formatCurrent,
  formatDateTimeBR,
  formatFrequency,
  formatPowerFactor,
  formatVoltage,
} from "@/utils/formatters";
import { useMeasurement } from "../hooks/use-measurements";

const payloadStyle = {
  overflow: "auto",
  padding: 16,
  borderRadius: 8,
  background: "#101a30",
  color: "#dce8ff",
  fontSize: 12,
} as const;

export function MeasurementDetails({ measurementId }: { measurementId: string }) {
  const { state, reload } = useMeasurement(measurementId);

  if (state.status === "loading") {
    return <LoadingState label="Carregando medição…" />;
  }

  if (state.status === "error") {
    return <ErrorState message={state.error} onRetry={reload} />;
  }

  if (state.status === "empty") {
    return notFound();
  }

  const item = state.data;

  return (
    <>
      <PageHeader
        title="Detalhes da medição"
        description={`${item.device_id} · sequência ${item.sequence}`}
        actions={
          <Link href="/measurements" className={ui.button}>
            Voltar
          </Link>
        }
      />
      <div className={`${ui.grid} ${ui.metrics}`}>
        <Card className={ui.section}>
          <small>Tensão RMS</small>
          <h2>{formatVoltage(item.voltage_rms)}</h2>
        </Card>
        <Card className={ui.section}>
          <small>Corrente RMS</small>
          <h2>{formatCurrent(item.current_rms)}</h2>
        </Card>
        <Card className={ui.section}>
          <small>Frequência</small>
          <h2>{formatFrequency(item.frequency_hz)}</h2>
        </Card>
        <Card className={ui.section}>
          <small>Fator de potência</small>
          <h2>{formatPowerFactor(item.power_factor)}</h2>
        </Card>
      </div>
      <Card className={ui.section}>
        <div className={ui.sectionHeader}>
          <div>
            <h2>Registro da API</h2>
            <p>Recebido em {formatDateTimeBR(item.created_at)}</p>
          </div>
          <Badge tone={item.anomaly_status === "anomaly" ? "critical" : "ok"}>
            {item.anomaly_status === "anomaly" ? "Anomalia" : "Normal"}
          </Badge>
        </div>
        <pre style={payloadStyle}>{JSON.stringify(item, null, 2)}</pre>
      </Card>
    </>
  );
}
