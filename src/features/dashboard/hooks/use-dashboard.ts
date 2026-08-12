"use client";

import { useCallback, useEffect, useState } from "react";
import { mockDeviceService } from "@/features/devices/services/device.service";
import type { Device } from "@/features/devices/types";
import type { AsyncState } from "@/lib/result";
import { mockDashboardService } from "../services/dashboard.service";
import type { DashboardData, DashboardFilters } from "../types";

const initialFilters: DashboardFilters = {
  deviceId: "esp32-s3-001",
  period: "24h",
  startDate: "",
  endDate: "",
  interval: "1h",
};

// O mock permanece como fonte padrão até existir um BFF seguro.
const dashboardService = mockDashboardService;
const deviceService = mockDeviceService;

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
      const [data, devicePage] = await Promise.all([
        dashboardService.get(appliedFilters),
        deviceService.list({ is_active: true, page_size: 100 }),
      ]);
      setDevices(devicePage.items);
      setState(data.series.length > 0 ? { status: "success", data } : { status: "empty" });
    } catch {
      setState({
        status: "error",
        error: "Não foi possível carregar o dashboard. Tente novamente.",
      });
    }
  }, [appliedFilters]);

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
