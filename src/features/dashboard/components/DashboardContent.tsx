import { Activity, AlertTriangle, Gauge, Waves, Zap } from "lucide-react";
import type { EChartsOption } from "echarts";
import { EChart } from "@/components/charts/EChart";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { MetricCard } from "@/components/ui/MetricCard";
import ui from "@/components/ui/ui.module.css";
import {
  formatCurrent,
  formatDateTimeBR,
  formatFrequency,
  formatPowerFactor,
  formatVoltage,
} from "@/utils/formatters";
import type { DashboardData } from "../types";
import styles from "./dashboard.module.css";

interface DashboardContentProps {
  data: DashboardData;
  lineOption: EChartsOption;
  complianceOption: EChartsOption;
}

export function DashboardContent({ data, lineOption, complianceOption }: DashboardContentProps) {
  const latest = data.summary.latest_measurement;
  const metrics = [
    {
      label: "Tensão RMS",
      value: formatVoltage(latest?.voltage_rms ?? null),
      icon: Zap,
      state: latest?.voltage_status === "adequate" ? "Faixa adequada" : "Requer atenção",
    },
    {
      label: "Corrente RMS",
      value: formatCurrent(latest?.current_rms ?? null),
      icon: Activity,
      state: "Carga monitorada",
    },
    {
      label: "Frequência",
      value: formatFrequency(latest?.frequency_hz ?? null),
      icon: Waves,
      state: latest?.frequency_status === "adequate" ? "Estável" : "Fora da faixa",
    },
    {
      label: "Fator de potência",
      value: formatPowerFactor(latest?.power_factor ?? null),
      icon: Gauge,
      state: "Deslocamento",
    },
  ];

  return (
    <>
      <div className={`${ui.grid} ${ui.metrics}`}>
        {metrics.map((metric) => (
          <MetricCard
            key={metric.label}
            {...metric}
            updatedAt={latest ? formatDateTimeBR(latest.measured_at) : undefined}
          />
        ))}
      </div>

      <div className={styles.chartGrid}>
        <Card className={ui.section}>
          <div className={ui.sectionHeader}>
            <div>
              <h2>Comportamento elétrico</h2>
              <p>Tensão e frequência ao longo do período selecionado</p>
            </div>
            <Badge tone="ok">{data.summary.indicators.total_samples} amostras</Badge>
          </div>
          <EChart
            className={styles.chart}
            option={lineOption}
            ariaLabel="Gráfico temporal de tensão e frequência"
          />
          <div className={styles.summaryBar}>
            <span>
              Tensão mínima
              <strong>{formatVoltage(data.summary.indicators.voltage_rms.minimum)}</strong>
            </span>
            <span>
              Tensão média
              <strong>{formatVoltage(data.summary.indicators.voltage_rms.average)}</strong>
            </span>
            <span>
              Tensão máxima
              <strong>{formatVoltage(data.summary.indicators.voltage_rms.maximum)}</strong>
            </span>
          </div>
        </Card>

        <Card className={ui.section}>
          <div className={ui.sectionHeader}>
            <div>
              <h2>Conformidade de tensão</h2>
              <p>Classificação operacional do período</p>
            </div>
          </div>
          <EChart
            className={`${styles.chart} ${styles.chartSmall}`}
            option={complianceOption}
            ariaLabel="Distribuição de conformidade da tensão"
          />
        </Card>
      </div>

      <div className={styles.chartGrid}>
        <Card className={ui.section}>
          <div className={ui.sectionHeader}>
            <div>
              <h2>Acompanhamento recomendado</h2>
              <p>Ocorrências que merecem análise, sem inferir falhas futuras</p>
            </div>
          </div>
          <div className={styles.riskList}>
            <div className={styles.riskItem}>
              <span className={styles.riskIcon}>
                <AlertTriangle size={17} />
              </span>
              <div>
                <strong>Oscilação relevante detectada</strong>
                <p>
                  Houve {data.summary.compliance.voltage.critical.count} leitura(s) em faixa
                  crítica. Recomenda-se acompanhar as próximas medições e avaliar o contexto
                  operacional.
                </p>
              </div>
            </div>
            <div className={styles.riskItem}>
              <span className={styles.riskIcon}>
                <Activity size={17} />
              </span>
              <div>
                <strong>
                  {data.summary.anomalies.anomaly_count} comportamento(s) fora do padrão
                </strong>
                <p>O indicador de anomalia não determina uma causa ou falha específica.</p>
              </div>
            </div>
          </div>
        </Card>

        <Card className={ui.section}>
          <div className={ui.sectionHeader}>
            <div>
              <h2>Potência</h2>
              <p>Médias calculadas pela API</p>
            </div>
          </div>
          <div className={styles.summaryBar}>
            <span>
              Ativa
              <strong>
                {Math.round(data.summary.indicators.active_power_w.average ?? 0).toLocaleString(
                  "pt-BR",
                )}{" "}
                W
              </strong>
            </span>
            <span>
              Aparente
              <strong>
                {Math.round(data.summary.indicators.apparent_power_va.average ?? 0).toLocaleString(
                  "pt-BR",
                )}{" "}
                VA
              </strong>
            </span>
            <span>
              Fator médio
              <strong>{formatPowerFactor(data.summary.indicators.power_factor.average)}</strong>
            </span>
          </div>
        </Card>
      </div>
    </>
  );
}
