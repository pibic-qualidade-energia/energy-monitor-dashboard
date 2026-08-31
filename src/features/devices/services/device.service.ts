import { apiClient } from "@/lib/api/api-client";
import { ApiError } from "@/lib/api/api-error";
import { mockDevices } from "../mocks/devices.mock";
import type {
  Device,
  DeviceCreate,
  DeviceCredentials,
  DevicePage,
  DeviceQuery,
  DeviceUpdate,
} from "../types";

export interface DeviceService {
  list(query?: DeviceQuery): Promise<DevicePage>;
  get(deviceId: string): Promise<Device | null>;
  create(payload: DeviceCreate): Promise<DeviceCredentials>;
  update(deviceId: string, payload: DeviceUpdate): Promise<Device>;
  deactivate(deviceId: string): Promise<Device>;
  rotateApiKey(deviceId: string): Promise<DeviceCredentials>;
}

function findMockDevice(deviceId: string): Device {
  const device = mockDevices.find((item) => item.device_id === deviceId);
  if (!device) throw new ApiError("NOT_FOUND", "Dispositivo não encontrado.");
  return device;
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
  async create(payload) {
    if (mockDevices.some((device) => device.device_id === payload.device_id)) {
      throw new ApiError("UNKNOWN", "Esse device_id já está cadastrado.", 409);
    }

    const now = new Date().toISOString();
    const apiKey = `em_demo_${crypto.randomUUID().replaceAll("-", "")}`;
    const device: Device = {
      id: crypto.randomUUID(),
      ...payload,
      is_active: true,
      api_key_prefix: apiKey.slice(0, 12),
      api_key_created_at: now,
      created_at: now,
      updated_at: now,
    };
    mockDevices.push(device);
    return { ...device, api_key: apiKey };
  },
  async update(deviceId, payload) {
    const device = findMockDevice(deviceId);
    Object.assign(device, payload, { updated_at: new Date().toISOString() });
    return device;
  },
  async deactivate(deviceId) {
    return this.update(deviceId, { is_active: false });
  },
  async rotateApiKey(deviceId) {
    const device = findMockDevice(deviceId);
    const apiKey = `em_demo_${crypto.randomUUID().replaceAll("-", "")}`;
    device.api_key_prefix = apiKey.slice(0, 12);
    device.api_key_created_at = new Date().toISOString();
    return { ...device, api_key: apiKey };
  },
};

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
  async get(deviceId) {
    try {
      return await apiClient.request<Device>(`/api/v1/devices/${encodeURIComponent(deviceId)}`);
    } catch (error) {
      if (error instanceof ApiError && error.code === "NOT_FOUND") return null;
      throw error;
    }
  },
  create: (payload) =>
    apiClient.request<DeviceCredentials>("/api/v1/devices", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  update: (deviceId, payload) =>
    apiClient.request<Device>(`/api/v1/devices/${encodeURIComponent(deviceId)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  deactivate: (deviceId) =>
    apiClient.request<Device>(`/api/v1/devices/${encodeURIComponent(deviceId)}`, {
      method: "DELETE",
    }),
  rotateApiKey: (deviceId) =>
    apiClient.request<DeviceCredentials>(
      `/api/v1/devices/${encodeURIComponent(deviceId)}/rotate-api-key`,
      { method: "POST" },
    ),
};
