import { mockDevices } from "@/features/devices/mocks/devices.mock";
import { remoteDeviceService } from "@/features/devices/services/device.service";
import type { Device } from "@/features/devices/types";
import { mockMeasurements } from "@/features/measurements/mocks/measurements.mock";
import { remoteMeasurementService } from "@/features/measurements/services/measurement.service";
import type { Measurement, MeasurementQuery } from "@/features/measurements/types";

export interface MonitoringService {
  listDevices(): Promise<Device[]>;
  listMeasurements(query?: MeasurementQuery): Promise<Measurement[]>;
}

export const mockMonitoringService: MonitoringService = {
  listDevices: () => Promise.resolve([...mockDevices]),
  listMeasurements: (query = {}) =>
    Promise.resolve(
      mockMeasurements.filter(
        (measurement) => !query.device_id || measurement.device_id === query.device_id,
      ),
    ),
};

export const remoteMonitoringService: MonitoringService = {
  async listDevices() {
    const response = await remoteDeviceService.list({
      is_active: true,
      page_size: 100,
    });
    return response.items;
  },
  async listMeasurements(query = {}) {
    const measurements: Measurement[] = [];
    let page = 1;
    let hasNext = true;

    while (hasNext && measurements.length < 500) {
      const response = await remoteMeasurementService.list({
        ...query,
        page,
        page_size: 100,
        sort_order: "desc",
      });
      measurements.push(...response.items);
      hasNext = response.has_next;
      page += 1;
    }

    return measurements.sort((left, right) => left.measured_at.localeCompare(right.measured_at));
  },
};
