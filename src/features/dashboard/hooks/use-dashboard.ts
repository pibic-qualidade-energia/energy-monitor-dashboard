"use client";

import { useCallback, useEffect, useState } from "react";
import { mockDeviceService, remoteDeviceService } from "@/features/devices/services/device.service";
import type { Device } from "@/features/devices/types";
import { selectDataService } from "@/lib/data-source";
import type { AsyncState } from "@/lib/result";
import { mockDashboardService, remoteDashboardService } from "../services/dashboard.service";
import type { DashboardData, DashboardFilters } from "../types";

const initialFilters: DashboardFilters = {
  deviceId: "esp32-s3-001",
  period: "24h",
  startDate: "",
  endDate: "",
  interval: "1h",
};

const dashboardService = selectDataService(mockDashboardService, remoteDashboardService);
const deviceService = selectDataService(mockDeviceService, remoteDeviceService);

export function validateDashboardFilters(filters: DashboardFilters): string | null {
  if (filters.period === "custom" && (!filters.startDate || !filters.endDate)) {
    return "Informe as datas inicial e final.";
  }

  if (filters.startDate && filters.endDate && filters.startDate > filters.endDate) {
    return "A data inicial não pode ser posterior à data final.";
  }

  return null;
}

export function useDashboard() {
  const [filters, setFilters] = useState(initialFilters);
  const [appliedFilters, setAppliedFilters] = useState(initialFilters);
  const [filterError, setFilterError] = useState<string | null>(null);
  const [devices, setDevices] = useState<Device[]>([]);
  const [state, setState] = useState<AsyncState<DashboardData>>({
    status: "loading",
  });

  const load = useCallback(async () => {
    setState({ status: "loading" });

    try {
      const devicePage = await deviceService.list({
        is_active: true,
        page_size: 100,
      });
      setDevices(devicePage.items);

      const deviceId =
        devicePage.items.find((device) => device.device_id === appliedFilters.deviceId)
          ?.device_id ?? devicePage.items[0]?.device_id;

      if (!deviceId) {
        setState({ status: "empty" });
        return;
      }

      if (filters.deviceId !== deviceId) {
        setFilters((current) => ({ ...current, deviceId }));
      }

      const data = await dashboardService.get({
        ...appliedFilters,
        deviceId,
      });
      setState(data.series.length > 0 ? { status: "success", data } : { status: "empty" });
    } catch {
      setState({
        status: "error",
        error: "Não foi possível carregar o dashboard. Tente novamente.",
      });
    }
  }, [appliedFilters, filters.deviceId]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timeoutId);
  }, [load]);

  const applyFilters = () => {
    const error = validateDashboardFilters(filters);
    setFilterError(error);

    if (!error) {
      setAppliedFilters(filters);
    }
  };

  const clearFilters = () => {
    setFilters(initialFilters);
    setAppliedFilters(initialFilters);
    setFilterError(null);
  };

  return {
    filters,
    setFilters,
    filterError,
    devices,
    state,
    applyFilters,
    clearFilters,
    reload: load,
  };
}
