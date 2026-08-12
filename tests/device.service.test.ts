import { afterEach, describe, expect, it, vi } from "vitest";
import { mockDeviceService } from "@/features/devices/services/device.service";

async function settleMockDelay<T>(operation: Promise<T>): Promise<T> {
  await vi.advanceTimersByTimeAsync(300);
  return operation;
}

describe("mockDeviceService", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("filtra dispositivos por texto e situação", async () => {
    vi.useFakeTimers();

    const result = await settleMockDelay(
      mockDeviceService.list({ search: "produção", is_active: false }),
    );

    expect(result.items).toHaveLength(1);
    expect(result.items[0]).toMatchObject({
      device_id: "esp32-s3-003",
      is_active: false,
    });
  });

  it("pagina os resultados e informa a navegação", async () => {
    vi.useFakeTimers();

    const firstPage = await settleMockDelay(mockDeviceService.list({ page: 1, page_size: 2 }));
    const secondPage = await settleMockDelay(mockDeviceService.list({ page: 2, page_size: 2 }));

    expect(firstPage).toMatchObject({
      page: 1,
      page_size: 2,
      total_items: 3,
      total_pages: 2,
      has_next: true,
      has_previous: false,
    });
    expect(secondPage).toMatchObject({
      page: 2,
      has_next: false,
      has_previous: true,
    });
    expect(secondPage.items).toHaveLength(1);
  });

  it("retorna null quando o dispositivo não existe", async () => {
    vi.useFakeTimers();

    const result = await settleMockDelay(mockDeviceService.get("dispositivo-inexistente"));

    expect(result).toBeNull();
  });
});
