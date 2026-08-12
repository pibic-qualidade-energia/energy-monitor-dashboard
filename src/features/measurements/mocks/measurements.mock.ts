import type { Measurement } from "../types";

const start = new Date("2026-07-19T15:00:00-03:00").getTime();

export const mockMeasurements: Measurement[] = Array.from({ length: 72 }, (_, index) => {
  const voltage = 220 + Math.sin(index / 4) * 5 + (index === 17 ? -27 : index === 49 ? 19 : 0);
  const current = 8.4 + Math.sin(index / 5) * 2.7;
  const frequency = 60 + Math.cos(index / 6) * 0.08 + (index === 49 ? 0.45 : 0);
  const powerFactor = 0.94 + Math.sin(index / 8) * 0.035;
  const voltageStatus =
    voltage < 202 || voltage > 231
      ? "critical"
      : voltage < 209 || voltage > 229
        ? "precarious"
        : "adequate";

  return {
    id: `9f8d813a-20cb-4bd6-a242-${String(index).padStart(12, "0")}`,
    device_id: index % 9 === 0 ? "esp32-s3-002" : "esp32-s3-001",
    sequence: 3900 + index,
    measured_at: new Date(start + index * 60 * 60 * 1000).toISOString(),
    voltage_rms: Number(voltage.toFixed(2)),
    current_rms: Number(current.toFixed(2)),
    frequency_hz: Number(frequency.toFixed(2)),
    phase_angle_deg: 12.4,
    power_factor: Number(powerFactor.toFixed(3)),
    apparent_power_va: Number((voltage * current).toFixed(2)),
    active_power_w: Number((voltage * current * powerFactor).toFixed(2)),
    voltage_status: voltageStatus,
    frequency_status: frequency < 59.9 || frequency > 60.1 ? "out_of_range" : "adequate",
    anomaly_status: index === 17 || index === 49 ? "anomaly" : "normal",
    firmware_version: "0.1.0",
    created_at: new Date(start + index * 60 * 60 * 1000 + 1500).toISOString(),
  } satisfies Measurement;
});
