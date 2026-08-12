import type { EChartsOption } from "echarts";
import type { DashboardData } from "../types";

export function createLineOption(data: DashboardData | null): EChartsOption {
  return {
    animationDuration: 450,
    tooltip: { trigger: "axis" },
    legend: { data: ["Tensão (V)", "Frequência (Hz)"], bottom: 0 },
    grid: { left: 48, right: 24, top: 26, bottom: 48 },
    xAxis: {
      type: "category",
      boundaryGap: false,
      data:
        data?.series.map((item) =>
          new Date(item.measured_at).toLocaleTimeString("pt-BR", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        ) ?? [],
    },
    yAxis: [
      { type: "value", name: "V", min: 185, max: 245 },
      { type: "value", name: "Hz", min: 59.4, max: 60.6 },
    ],
    series: [
      {
        name: "Tensão (V)",
        type: "line",
        smooth: true,
        showSymbol: false,
        lineStyle: { width: 2.5, color: "#1768e5" },
        areaStyle: { color: "rgba(23,104,229,.10)" },
        data: data?.series.map((item) => item.voltage_rms) ?? [],
      },
      {
        name: "Frequência (Hz)",
        type: "line",
        yAxisIndex: 1,
        smooth: true,
        showSymbol: false,
        lineStyle: { width: 2, color: "#e88c18" },
        data: data?.series.map((item) => item.frequency_hz) ?? [],
      },
    ],
  };
}

export function createComplianceOption(data: DashboardData | null): EChartsOption {
  return {
    tooltip: { trigger: "item" },
    legend: { bottom: 0 },
    series: [
      {
        type: "pie",
        radius: ["55%", "76%"],
        center: ["50%", "44%"],
        label: { show: false },
        data: [
          {
            name: "Adequada",
            value: data?.summary.compliance.voltage.adequate.count ?? 0,
            itemStyle: { color: "#16a36a" },
          },
          {
            name: "Precária",
            value: data?.summary.compliance.voltage.precarious.count ?? 0,
            itemStyle: { color: "#e88c18" },
          },
          {
            name: "Crítica",
            value: data?.summary.compliance.voltage.critical.count ?? 0,
            itemStyle: { color: "#e2494f" },
          },
        ],
      },
    ],
  };
}
