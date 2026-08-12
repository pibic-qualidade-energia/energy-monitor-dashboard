import { describe, expect, it } from "vitest";
import { validateDashboardFilters } from "@/features/dashboard/hooks/use-dashboard";
import { mockDashboardService } from "@/features/dashboard/services/dashboard.service";
import type { DashboardFilters } from "@/features/dashboard/types";

const defaultFilters: DashboardFilters = {
  deviceId: "esp32-s3-001",
  period: "24h",
  startDate: "",
  endDate: "",
  interval: "1h",
};

describe("filtros do dashboard", () => {
  it("rejeita período personalizado incompleto", () => {
    expect(
      validateDashboardFilters({
        ...defaultFilters,
        period: "custom",
      }),
    ).toMatch(/datas/);
  });

  it("rejeita intervalo invertido", () => {
    expect(
      validateDashboardFilters({
        ...defaultFilters,
        period: "custom",
        startDate: "2026-07-22",
        endDate: "2026-07-21",
      }),
    ).toMatch(/posterior/);
  });

  it("mantém summary e série no contrato do serviço mock", async () => {
    const data = await mockDashboardService.get(defaultFilters);

    expect(data.summary.device.device_id).toBe(defaultFilters.deviceId);
    expect(data.summary.indicators.total_samples).toBe(data.series.length);
    expect(data.series.length).toBeGreaterThan(0);
  });
});
