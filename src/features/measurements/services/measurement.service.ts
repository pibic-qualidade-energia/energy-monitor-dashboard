import { apiClient } from "@/lib/api/api-client";
import { ApiError } from "@/lib/api/api-error";
import { mockMeasurements } from "../mocks/measurements.mock";
import type {
  AggregationInterval,
  Measurement,
  MeasurementAggregateResponse,
  MeasurementPage,
  MeasurementQuery,
  NumericAggregate,
} from "../types";

type NumericMeasurementKey =
  | "voltage_rms"
  | "current_rms"
  | "frequency_hz"
  | "power_factor"
  | "apparent_power_va"
  | "active_power_w";

export interface MeasurementService {
  list(query?: MeasurementQuery): Promise<MeasurementPage>;
  get(id: string): Promise<Measurement | null>;
  aggregates(
    deviceId: string,
    startAt: string,
    endAt: string,
    interval: AggregationInterval,
  ): Promise<MeasurementAggregateResponse>;
}

function summarize(items: Measurement[], key: NumericMeasurementKey): NumericAggregate {
  const values = items.map((item) => item[key]);

  return {
    average: values.reduce((total, value) => total + value, 0) / values.length,
    minimum: Math.min(...values),
    maximum: Math.max(...values),
  };
}

function buildBuckets(source: Measurement[], interval: AggregationInterval): Measurement[][] {
  const size = interval === "10m" ? 1 : interval === "1h" ? 3 : 12;

  return Array.from({ length: Math.ceil(source.length / size) }, (_, index) =>
    source.slice(index * size, index * size + size),
  );
}

export const mockMeasurementService: MeasurementService = {
  async list(query = {}) {
    await new Promise((resolve) => setTimeout(resolve, 260));
    let items = mockMeasurements.filter(
      (item) => !query.device_id || item.device_id === query.device_id,
    );

    if (query.start_at) {
      items = items.filter((item) => item.measured_at >= query.start_at!);
    }
    if (query.end_at) {
      items = items.filter((item) => item.measured_at <= query.end_at!);
    }

    const page = query.page ?? 1;
    const pageSize = query.page_size ?? 20;
    const offset = (page - 1) * pageSize;

    return {
      items: items.slice(offset, offset + pageSize),
      page,
      page_size: pageSize,
      total_items: items.length,
      total_pages: Math.ceil(items.length / pageSize),
      has_next: offset + pageSize < items.length,
      has_previous: page > 1,
    };
  },

  async get(id) {
    return mockMeasurements.find((item) => item.id === id) ?? null;
  },

  async aggregates(deviceId, startAt, endAt, interval) {
    const source = mockMeasurements.filter(
      (item) =>
        item.device_id === deviceId && item.measured_at >= startAt && item.measured_at <= endAt,
    );
    const buckets = buildBuckets(source, interval);

    return {
      device_id: deviceId,
      interval,
      timezone: "America/Araguaina",
      start_at: startAt,
      end_at: endAt,
      total_buckets: buckets.length,
      total_samples: source.length,
      items: buckets.map((items) => ({
        bucket_start: items[0]!.measured_at,
        bucket_end: items.at(-1)!.measured_at,
        sample_count: items.length,
        voltage_rms: summarize(items, "voltage_rms"),
        current_rms: summarize(items, "current_rms"),
        frequency_hz: summarize(items, "frequency_hz"),
        power_factor: summarize(items, "power_factor"),
        apparent_power_va: summarize(items, "apparent_power_va"),
        active_power_w: summarize(items, "active_power_w"),
        voltage_status_counts: {
          adequate: items.filter((item) => item.voltage_status === "adequate").length,
          precarious: items.filter((item) => item.voltage_status === "precarious").length,
          critical: items.filter((item) => item.voltage_status === "critical").length,
        },
        frequency_status_counts: {
          adequate: items.filter((item) => item.frequency_status === "adequate").length,
          out_of_range: items.filter((item) => item.frequency_status === "out_of_range").length,
        },
      })),
    };
  },
};

// As chamadas remotas usam o BFF de mesma origem; a chave administrativa não chega ao navegador.
export const remoteMeasurementService: MeasurementService = {
  list: (query = {}) =>
    apiClient.request<MeasurementPage>("/api/v1/measurements", {
      query: {
        device_id: query.device_id,
        start_at: query.start_at,
        end_at: query.end_at,
        page: query.page,
        page_size: query.page_size,
        sort_order: query.sort_order,
      },
    }),
  async get(id) {
    try {
      return await apiClient.request<Measurement>(`/api/v1/measurements/${encodeURIComponent(id)}`);
    } catch (error) {
      if (error instanceof ApiError && error.code === "NOT_FOUND") return null;
      throw error;
    }
  },
  aggregates: (deviceId, startAt, endAt, interval) =>
    apiClient.request<MeasurementAggregateResponse>("/api/v1/measurements/aggregates", {
      query: {
        device_id: deviceId,
        start_at: startAt,
        end_at: endAt,
        interval,
        timezone: "America/Araguaina",
      },
    }),
};
