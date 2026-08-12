import { mockDevices } from "@/features/devices/mocks/devices.mock";
import { mockMeasurements } from "@/features/measurements/mocks/measurements.mock";
import type { Measurement, MeasurementPage, MeasurementQuery } from "@/features/measurements/types";
import { apiClient } from "@/lib/api/api-client";
import type { DashboardData, DashboardFilters, DashboardSummary, NumericSummary } from "../types";

const REMOTE_PAGE_SIZE = 100;

export interface DashboardService {
  get(filters: DashboardFilters): Promise<DashboardData>;
}

function summarize(values: number[]): NumericSummary {
  if (values.length === 0) {
    return { average: null, minimum: null, maximum: null };
  }

  return {
    average: values.reduce((total, value) => total + value, 0) / values.length,
    minimum: Math.min(...values),
    maximum: Math.max(...values),
  };
}

function percentage(count: number, total: number): number {
  return total > 0 ? Number(((count / total) * 100).toFixed(1)) : 0;
}

function buildMockSummary(filters: DashboardFilters, series: Measurement[]): DashboardSummary {
  const device = mockDevices.find((item) => item.device_id === filters.deviceId) ?? mockDevices[0];
  const adequateVoltage = series.filter((item) => item.voltage_status === "adequate").length;
  const precariousVoltage = series.filter((item) => item.voltage_status === "precarious").length;
  const criticalVoltage = series.filter((item) => item.voltage_status === "critical").length;
  const adequateFrequency = series.filter((item) => item.frequency_status === "adequate").length;
  const anomalyCount = series.filter((item) => item.anomaly_status === "anomaly").length;
  const now = new Date().toISOString();

  return {
    device: {
      device_id: device.device_id,
      name: device.name,
      nominal_voltage: device.nominal_voltage,
      is_active: device.is_active,
    },
    period: {
      start_at: series[0]?.measured_at ?? now,
      end_at: series.at(-1)?.measured_at ?? now,
    },
    latest_measurement: series.at(-1) ?? null,
    indicators: {
      total_samples: series.length,
      voltage_rms: summarize(series.map((item) => item.voltage_rms)),
      current_rms: summarize(series.map((item) => item.current_rms)),
      frequency_hz: summarize(series.map((item) => item.frequency_hz)),
      power_factor: summarize(series.map((item) => item.power_factor)),
      apparent_power_va: summarize(series.map((item) => item.apparent_power_va)),
      active_power_w: summarize(series.map((item) => item.active_power_w)),
    },
    compliance: {
      voltage: {
        adequate: {
          count: adequateVoltage,
          percentage: percentage(adequateVoltage, series.length),
        },
        precarious: {
          count: precariousVoltage,
          percentage: percentage(precariousVoltage, series.length),
        },
        critical: {
          count: criticalVoltage,
          percentage: percentage(criticalVoltage, series.length),
        },
      },
      frequency: {
        adequate: {
          count: adequateFrequency,
          percentage: percentage(adequateFrequency, series.length),
        },
        out_of_range: {
          count: series.length - adequateFrequency,
          percentage: percentage(series.length - adequateFrequency, series.length),
        },
      },
    },
    anomalies: {
      anomaly_count: anomalyCount,
      normal_count: series.length - anomalyCount,
      not_evaluated_count: 0,
      unknown_count: 0,
      evaluated_count: series.length,
      anomaly_percentage: percentage(anomalyCount, series.length),
      evaluation_coverage_percentage: series.length > 0 ? 100 : 0,
    },
  };
}

function getMockSeries(filters: DashboardFilters): Measurement[] {
  const device = mockDevices.find((item) => item.device_id === filters.deviceId) ?? mockDevices[0];
  const deviceMeasurements = mockMeasurements.filter((item) => item.device_id === device.device_id);
  const limit = filters.period === "24h" ? 24 : filters.period === "7d" ? 72 : undefined;

  return limit ? deviceMeasurements.slice(-limit) : deviceMeasurements;
}

function dateAtBoundary(date: string, boundary: "start" | "end"): string {
  const time = boundary === "start" ? "00:00:00.000" : "23:59:59.999";
  return new Date(`${date}T${time}-03:00`).toISOString();
}

function resolveRemotePeriod(
  filters: DashboardFilters,
): Pick<MeasurementQuery, "start_at" | "end_at"> {
  if (filters.period === "custom") {
    return {
      start_at: dateAtBoundary(filters.startDate, "start"),
      end_at: dateAtBoundary(filters.endDate, "end"),
    };
  }

  if (filters.period === "24h") {
    // O endpoint usa as últimas 24 horas quando as datas são omitidas.
    return {};
  }

  const endAt = new Date();
  const startAt = new Date(endAt);
  startAt.setUTCDate(startAt.getUTCDate() - (filters.period === "7d" ? 7 : 30));

  return {
    start_at: startAt.toISOString(),
    end_at: endAt.toISOString(),
  };
}

async function listRemoteMeasurements(query: MeasurementQuery): Promise<Measurement[]> {
  const items: Measurement[] = [];
  let page = 1;
  let hasNext = true;

  while (hasNext) {
    const response = await apiClient.request<MeasurementPage>("/api/v1/measurements", {
      query: {
        device_id: query.device_id,
        start_at: query.start_at,
        end_at: query.end_at,
        page,
        page_size: REMOTE_PAGE_SIZE,
        sort_order: "asc",
      },
    });

    items.push(...response.items);
    hasNext = response.has_next;
    page += 1;
  }

  return items;
}

export const mockDashboardService: DashboardService = {
  async get(filters) {
    await new Promise((resolve) => setTimeout(resolve, 320));
    const series = getMockSeries(filters);

    return {
      summary: buildMockSummary(filters, series),
      series,
    };
  },
};

// Preparado para uso futuro atrás de um BFF que injete X-Admin-Key no servidor.
// Nenhuma chave administrativa é lida ou enviada pelo bundle do navegador.
export const remoteDashboardService: DashboardService = {
  async get(filters) {
    const period = resolveRemotePeriod(filters);
    const query: MeasurementQuery = {
      device_id: filters.deviceId,
      ...period,
    };

    const [summary, series] = await Promise.all([
      apiClient.request<DashboardSummary>("/api/v1/dashboard/summary", {
        query: {
          device_id: query.device_id,
          start_at: query.start_at,
          end_at: query.end_at,
        },
      }),
      listRemoteMeasurements(query),
    ]);

    return { summary, series };
  },
};
