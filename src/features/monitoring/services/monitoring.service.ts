import { mockDevices } from "@/features/devices/mocks/devices.mock";
import { remoteDeviceService } from "@/features/devices/services/device.service";
import type { Device } from "@/features/devices/types";
import { mockMeasurements } from "@/features/measurements/mocks/measurements.mock";
import { remoteMeasurementService } from "@/features/measurements/services/measurement.service";
import type { Measurement } from "@/features/measurements/types";

export interface MonitoringService {
  listDevices(): Promise<Device[]>;
  listMeasurements(): Promise<Measurement[]>;
}

export const mockMonitoringService: MonitoringService = {
  listDevices: () => Promise.resolve([...mockDevices]),
  listMeasurements: () => Promise.resolve([...mockMeasurements]),
};

export const remoteMonitoringService: MonitoringService = {
  async listDevices() {
    const response = await remoteDeviceService.list({
      is_active: true,
      page_size: 100,
    });
    return response.items;
  },
  async listMeasurements() {
    const response = await remoteMeasurementService.list({ page_size: 100 });
    return response.items;
  },
};
