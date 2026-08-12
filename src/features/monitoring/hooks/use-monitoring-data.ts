"use client";

import { useCallback, useEffect, useState } from "react";
import type { Device } from "@/features/devices/types";
import type { Measurement } from "@/features/measurements/types";
import type { AsyncState } from "@/lib/result";
import { mockMonitoringService } from "../services/monitoring.service";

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
    mockMonitoringService.listDevices,
    "Não foi possível carregar os dispositivos.",
  );
}

export function useMonitoringMeasurements() {
  return useMonitoringResource<Measurement>(
    mockMonitoringService.listMeasurements,
    "Não foi possível carregar as medições.",
  );
}
