import { apiClient } from "@/lib/api/api-client";
import { mockDevices } from "../mocks/devices.mock";
import type { Device, DevicePage, DeviceQuery } from "../types";

export interface DeviceService {
  list(query?: DeviceQuery): Promise<DevicePage>;
  get(deviceId: string): Promise<Device | null>;
}

export const mockDeviceService: DeviceService = {
  async list(query = {}) {
    await new Promise((resolve) => setTimeout(resolve, 220));
    const search = query.search?.trim().toLowerCase();
    const filtered = mockDevices.filter(
      (device) =>
        (query.is_active === undefined || device.is_active === query.is_active) &&
        (!search ||
          device.device_id.toLowerCase().includes(search) ||
          device.name?.toLowerCase().includes(search)),
    );
    const page = query.page ?? 1;
    const pageSize = query.page_size ?? 50;
    const start = (page - 1) * pageSize;

    return {
      items: filtered.slice(start, start + pageSize),
      page,
      page_size: pageSize,
      total_items: filtered.length,
      total_pages: Math.ceil(filtered.length / pageSize),
      has_next: start + pageSize < filtered.length,
      has_previous: page > 1,
    };
  },
  async get(deviceId) {
    await new Promise((resolve) => setTimeout(resolve, 120));
    return mockDevices.find((device) => device.device_id === deviceId) ?? null;
  },
};

// Implementação preparada para uso futuro atrás de um BFF seguro.
export const remoteDeviceService: DeviceService = {
  list: (query = {}) =>
    apiClient.request<DevicePage>("/api/v1/devices", {
      query: {
        search: query.search,
        is_active: query.is_active,
        page: query.page,
        page_size: query.page_size,
        sort_order: query.sort_order,
      },
    }),
  get: (deviceId) => apiClient.request<Device>(`/api/v1/devices/${encodeURIComponent(deviceId)}`),
};
