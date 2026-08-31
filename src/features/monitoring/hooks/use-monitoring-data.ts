"use client";

import { useCallback, useEffect, useState } from "react";
import type { Device } from "@/features/devices/types";
import type { Measurement } from "@/features/measurements/types";
import { selectDataService } from "@/lib/data-source";
import type { AsyncState } from "@/lib/result";
import { mockMonitoringService, remoteMonitoringService } from "../services/monitoring.service";

const monitoringService = selectDataService(mockMonitoringService, remoteMonitoringService);

function useMonitoringResource<T>(loadResource: () => Promise<T[]>, errorMessage: string) {
  const [state, setState] = useState<AsyncState<T[]>>({ status: "loading" });

  const load = useCallback(async () => {
    setState({ status: "loading" });

    try {
      const data = await loadResource();
      setState(data.length > 0 ? { status: "success", data } : { status: "empty" });
    } catch {
      setState({ status: "error", error: errorMessage });
    }
  }, [errorMessage, loadResource]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timeoutId);
  }, [load]);

  return { state, reload: load };
}

export function useMonitoringDevices() {
  return useMonitoringResource<Device>(
    monitoringService.listDevices,
    "Não foi possível carregar os dispositivos.",
  );
}

export function useMonitoringMeasurements(deviceId?: string) {
  const loadMeasurements = useCallback(
    () => monitoringService.listMeasurements({ device_id: deviceId }),
    [deviceId],
  );

  return useMonitoringResource<Measurement>(
    loadMeasurements,
    "Não foi possível carregar as medições.",
  );
}
