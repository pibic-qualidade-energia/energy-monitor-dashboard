"use client";

import { useCallback, useEffect, useState } from "react";
import { mockDeviceService, remoteDeviceService } from "@/features/devices/services/device.service";
import type { Device } from "@/features/devices/types";
import { selectDataService } from "@/lib/data-source";
import type { AsyncState } from "@/lib/result";
import { mockMeasurementService, remoteMeasurementService } from "../services/measurement.service";
import type { Measurement, MeasurementPage, MeasurementQuery } from "../types";

const deviceService = selectDataService(mockDeviceService, remoteDeviceService);
const measurementService = selectDataService(mockMeasurementService, remoteMeasurementService);

export function useMeasurements(initial: MeasurementQuery = {}) {
  const [query, setQuery] = useState<MeasurementQuery>(initial);
  const [devices, setDevices] = useState<Device[]>([]);
  const [state, setState] = useState<AsyncState<MeasurementPage>>({
    status: "loading",
  });

  const load = useCallback(async () => {
    setState({ status: "loading" });

    if (query.start_at && query.end_at && query.start_at > query.end_at) {
      setState({
        status: "error",
        error: "A data inicial não pode ser posterior à data final.",
      });
      return;
    }

    try {
      const [data, devicePage] = await Promise.all([
        measurementService.list(query),
        deviceService.list({ is_active: true, page_size: 100 }),
      ]);
      setDevices(devicePage.items);
      setState(data.items.length ? { status: "success", data } : { status: "empty" });
    } catch {
      setState({
        status: "error",
        error: "Não foi possível carregar as medições.",
      });
    }
  }, [query]);

  useEffect(() => {
    const id = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(id);
  }, [load]);

  return { state, devices, query, setQuery, reload: load };
}

export function useMeasurement(measurementId: string) {
  const [state, setState] = useState<AsyncState<Measurement>>({
    status: "loading",
  });

  const load = useCallback(async () => {
    setState({ status: "loading" });

    try {
      const measurement = await measurementService.get(measurementId);
      setState(measurement ? { status: "success", data: measurement } : { status: "empty" });
    } catch {
      setState({
        status: "error",
        error: "Não foi possível carregar a medição.",
      });
    }
  }, [measurementId]);

  useEffect(() => {
    const id = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(id);
  }, [load]);

  return { state, reload: load };
}
