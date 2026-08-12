export type VoltageStatus = "adequate" | "precarious" | "critical";
export type FrequencyStatus = "adequate" | "out_of_range";
export type AnomalyStatus = "not_evaluated" | "normal" | "anomaly";
export type AggregationInterval = "10m" | "1h" | "1d";

export interface Measurement {
  id: string;
  device_id: string;
  sequence: number;
  measured_at: string;
  voltage_rms: number;
  current_rms: number;
  frequency_hz: number;
  phase_angle_deg: number;
  power_factor: number;
  apparent_power_va: number;
  active_power_w: number;
  voltage_status: VoltageStatus;
  frequency_status: FrequencyStatus;
  anomaly_status: AnomalyStatus;
  firmware_version: string | null;
  created_at: string;
}

export interface MeasurementPage {
  items: Measurement[];
  page: number;
  page_size: number;
  total_items: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
}

export interface MeasurementQuery {
  device_id?: string;
  start_at?: string;
  end_at?: string;
  page?: number;
  page_size?: number;
  sort_order?: "asc" | "desc";
}

export interface NumericAggregate {
  average: number;
  minimum: number;
  maximum: number;
}

export interface MeasurementAggregateItem {
  bucket_start: string;
  bucket_end: string;
  sample_count: number;
  voltage_rms: NumericAggregate;
  current_rms: NumericAggregate;
  frequency_hz: NumericAggregate;
  power_factor: NumericAggregate;
  apparent_power_va: NumericAggregate;
  active_power_w: NumericAggregate;
  voltage_status_counts: {
    adequate: number;
    precarious: number;
    critical: number;
  };
  frequency_status_counts: {
    adequate: number;
    out_of_range: number;
  };
}

export interface MeasurementAggregateResponse {
  device_id: string;
  interval: AggregationInterval;
  timezone: string;
  start_at: string;
  end_at: string;
  total_buckets: number;
  total_samples: number;
  items: MeasurementAggregateItem[];
}
