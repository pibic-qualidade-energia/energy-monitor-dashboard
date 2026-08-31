"use client";

import { useMemo, useState } from "react";
import type { EChartsOption } from "echarts";
import { EChart } from "@/components/charts/EChart";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import ui from "@/components/ui/ui.module.css";
import type { Measurement } from "@/features/measurements/types";
import { useMonitoringDevices, useMonitoringMeasurements } from "../hooks/use-monitoring-data";
import { MonitoringDataState } from "./MonitoringDataState";
import styles from "./monitoring.module.css";

type AggregationInterval = "10m" | "1h" | "1d";

interface ChartDefinition {
  title: string;
  option: EChartsOption;
  label: string;
}

const baseGrid = {
  left: 48,
  right: 22,
  top: 30,
  bottom: 40,
};

const emptyMeasurements: Measurement[] = [];

function createLineOption(
  series: Array<{ name: string; data: number[]; color: string }>,
  labels: string[],
): EChartsOption {
  return {
    tooltip: { trigger: "axis" },
    legend: { bottom: 0 },
    grid: baseGrid,
    xAxis: { type: "category", data: labels },
    yAxis: { type: "value", scale: true },
    series: series.map((item) => ({
      name: item.name,
      type: "line",
      smooth: true,
      showSymbol: false,
      data: item.data,
      lineStyle: { width: 2, color: item.color },
    })),
  };
}

function buildCharts(
  measurements: Measurement[],
  interval: AggregationInterval,
): ChartDefinition[] {
  const step = interval === "10m" ? 1 : interval === "1h" ? 2 : 6;
  const points = measurements.filter((_, index) => index % step === 0);
  const labels = points.map((item) =>
    new Date(item.measured_at).toLocaleDateString("pt-BR", {
      day: "2-digit",
      hour: "2-digit",
    }),
  );

  return [
    {
      title: "Tensão RMS",
      option: createLineOption(
        [
          {
            name: "Tensão (V)",
            data: points.map((item) => item.voltage_rms),
            color: "#1768e5",
          },
        ],
        labels,
      ),
      label: "Série temporal de tensão RMS",
    },
    {
      title: "Corrente RMS",
      option: createLineOption(
        [
          {
            name: "Corrente (A)",
            data: points.map((item) => item.current_rms),
            color: "#16a36a",
          },
        ],
        labels,
      ),
      label: "Série temporal de corrente RMS",
    },
    {
      title: "Frequência",
      option: createLineOption(
        [
          {
            name: "Frequência (Hz)",
            data: points.map((item) => item.frequency_hz),
            color: "#e88c18",
          },
        ],
        labels,
      ),
      label: "Série temporal de frequência",
    },
    {
      title: "Potência ativa e aparente",
      option: createLineOption(
        [
          {
            name: "Ativa (W)",
            data: points.map((item) => item.active_power_w),
            color: "#7047c8",
          },
          {
            name: "Aparente (VA)",
            data: points.map((item) => item.apparent_power_va),
            color: "#1768e5",
          },
        ],
        labels,
      ),
      label: "Comparação entre potência ativa e aparente",
    },
    {
      title: "Fator de potência",
      option: createLineOption(
        [
          {
            name: "Fator",
            data: points.map((item) => item.power_factor),
            color: "#0f8a70",
          },
        ],
        labels,
      ),
      label: "Série temporal do fator de potência",
    },
  ];
}

export function AnalyticsView() {
  const [interval, setInterval] = useState<AggregationInterval>("1h");
  const [appliedInterval, setAppliedInterval] = useState<AggregationInterval>("1h");
  const [deviceId, setDeviceId] = useState("");
  const [status, setStatus] = useState("");
  const devicesResource = useMonitoringDevices();
  const devices = devicesResource.state.status === "success" ? devicesResource.state.data : [];
  const selectedDeviceId = deviceId || devices[0]?.device_id || "";
  const { state, reload } = useMonitoringMeasurements(selectedDeviceId || undefined);
  const measurements = state.status === "success" ? state.data : emptyMeasurements;
  const charts = useMemo(
    () => buildCharts(measurements, appliedInterval),
    [appliedInterval, measurements],
  );

  function applyFilters() {
    setAppliedInterval(interval);
    setStatus(`Visualização atualizada com agregação de ${interval}.`);
  }

  return (
    <>
      <PageHeader
        title="Gráficos e análises"
        description="Explore o histórico das grandezas medidas e calculadas pela API."
      />
      <Card className={ui.toolbar}>
        <div className={`${ui.field} ${ui.fieldGrow}`}>
          <label htmlFor="analytics-device">Dispositivo</label>
          <select
            className={ui.select}
            id="analytics-device"
            value={selectedDeviceId}
            onChange={(event) => {
              setDeviceId(event.target.value);
              setStatus("");
            }}
          >
            {devices.map((device) => (
              <option key={device.device_id} value={device.device_id}>
                {device.name ?? device.device_id} · {device.device_id}
              </option>
            ))}
          </select>
        </div>
        <div className={ui.field}>
          <label htmlFor="analytics-period">Período</label>
          <select className={ui.select} id="analytics-period">
            <option>Últimos 7 dias</option>
          </select>
        </div>
        <div className={ui.field}>
          <label htmlFor="analytics-interval">Agregação</label>
          <select
            className={ui.select}
            id="analytics-interval"
            value={interval}
            onChange={(event) => {
              setInterval(event.target.value as AggregationInterval);
              setStatus("");
            }}
          >
            <option value="1h">1 hora</option>
            <option value="10m">10 minutos</option>
            <option value="1d">1 dia</option>
          </select>
        </div>
        <Button variant="primary" onClick={applyFilters}>
          Aplicar filtros
        </Button>
        {status && <span role="status">{status}</span>}
      </Card>
      <MonitoringDataState
        state={state}
        emptyDescription="O dispositivo selecionado não possui medições no período."
        onRetry={reload}
      >
        {() => (
          <div className={`${ui.grid} ${ui.twoColumns}`}>
            {charts.map((chart) => (
              <Card className={ui.section} key={chart.title}>
                <div className={ui.sectionHeader}>
                  <h2>{chart.title}</h2>
                </div>
                <EChart className={styles.chart} option={chart.option} ariaLabel={chart.label} />
              </Card>
            ))}
          </div>
        )}
      </MonitoringDataState>
    </>
  );
}
