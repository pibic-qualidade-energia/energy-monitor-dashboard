import type { Measurement } from "@/features/measurements/types";

export interface NumericSummary {
  average: number | null;
  minimum: number | null;
  maximum: number | null;
}

export interface CountPercentage {
  count: number;
  percentage: number;
}

export interface DashboardSummary {
  device: {
    device_id: string;
    name: string | null;
    nominal_voltage: number;
    is_active: boolean;
  };
  period: {
    start_at: string;
    end_at: string;
  };
  latest_measurement: Measurement | null;
  indicators: {
    total_samples: number;
    voltage_rms: NumericSummary;
    current_rms: NumericSummary;
    frequency_hz: NumericSummary;
    power_factor: NumericSummary;
    apparent_power_va: NumericSummary;
    active_power_w: NumericSummary;
  };
  compliance: {
    voltage: {
      adequate: CountPercentage;
      precarious: CountPercentage;
      critical: CountPercentage;
    };
    frequency: {
      adequate: CountPercentage;
      out_of_range: CountPercentage;
    };
  };
  anomalies: {
    anomaly_count: number;
    normal_count: number;
    not_evaluated_count: number;
    unknown_count: number;
    evaluated_count: number;
    anomaly_percentage: number;
    evaluation_coverage_percentage: number;
  };
}

export interface DashboardFilters {
  deviceId: string;
  period: "24h" | "7d" | "30d" | "custom";
  startDate: string;
  endDate: string;
  interval: "10m" | "1h" | "1d";
}

export interface DashboardData {
  summary: DashboardSummary;
  series: DashboardSeriesPoint[];
}

export interface DashboardSeriesPoint {
  measured_at: string;
  voltage_rms: number;
  frequency_hz: number;
}
