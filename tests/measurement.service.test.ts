import { afterEach, describe, expect, it, vi } from "vitest";
import { mockMeasurements } from "@/features/measurements/mocks/measurements.mock";
import { mockMeasurementService } from "@/features/measurements/services/measurement.service";

async function settleMockDelay<T>(operation: Promise<T>): Promise<T> {
  await vi.advanceTimersByTimeAsync(300);
  return operation;
}

describe("mockMeasurementService", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("combina filtros de dispositivo e período", async () => {
    vi.useFakeTimers();
    const expected = mockMeasurements.filter(
      (item) =>
        item.device_id === "esp32-s3-002" &&
        item.measured_at >= mockMeasurements[9].measured_at &&
        item.measured_at <= mockMeasurements[36].measured_at,
    );

    const result = await settleMockDelay(
      mockMeasurementService.list({
        device_id: "esp32-s3-002",
        start_at: mockMeasurements[9].measured_at,
        end_at: mockMeasurements[36].measured_at,
      }),
    );

    expect(result.total_items).toBe(expected.length);
    expect(result.items).toEqual(expected);
  });

  it("pagina medições sem perder os totais", async () => {
    vi.useFakeTimers();

    const result = await settleMockDelay(mockMeasurementService.list({ page: 2, page_size: 10 }));

    expect(result).toMatchObject({
      page: 2,
      page_size: 10,
      total_items: mockMeasurements.length,
      total_pages: Math.ceil(mockMeasurements.length / 10),
      has_next: true,
      has_previous: true,
    });
    expect(result.items).toEqual(mockMeasurements.slice(10, 20));
  });

  it("agrega amostras e preserva mínimo, média e máximo", async () => {
    const source = mockMeasurements.filter((item) => item.device_id === "esp32-s3-001");
    const startAt = source[0].measured_at;
    const endAt = source[2].measured_at;
    const expectedVoltageAverage =
      source.slice(0, 3).reduce((total, item) => total + item.voltage_rms, 0) / 3;

    const result = await mockMeasurementService.aggregates("esp32-s3-001", startAt, endAt, "1h");

    expect(result).toMatchObject({
      device_id: "esp32-s3-001",
      interval: "1h",
      total_buckets: 1,
      total_samples: 3,
    });
    expect(result.items[0].sample_count).toBe(3);
    expect(result.items[0].voltage_rms.average).toBeCloseTo(expectedVoltageAverage);
    expect(result.items[0].voltage_rms.minimum).toBe(
      Math.min(...source.slice(0, 3).map((item) => item.voltage_rms)),
    );
    expect(result.items[0].voltage_rms.maximum).toBe(
      Math.max(...source.slice(0, 3).map((item) => item.voltage_rms)),
    );
  });

  it("retorna agregação vazia para dispositivo sem medições", async () => {
    const result = await mockMeasurementService.aggregates(
      "sem-medicoes",
      mockMeasurements[0].measured_at,
      mockMeasurements.at(-1)!.measured_at,
      "1d",
    );

    expect(result.total_samples).toBe(0);
    expect(result.total_buckets).toBe(0);
    expect(result.items).toEqual([]);
  });
});
