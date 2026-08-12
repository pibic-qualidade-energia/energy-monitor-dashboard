"use client";

import { useCallback, useEffect, useState } from "react";
import type { AsyncState } from "@/lib/result";
import { mockDeviceService } from "../services/device.service";
import type { Device, DevicePage, DeviceQuery } from "../types";

const deviceService = mockDeviceService;

export function useDevices(initial: DeviceQuery = {}) {
  const [query, setQuery] = useState<DeviceQuery>(initial);
  const [state, setState] = useState<AsyncState<DevicePage>>({
    status: "loading",
  });

  const load = useCallback(async () => {
    setState({ status: "loading" });
    try {
      const data = await deviceService.list(query);
      setState(data.items.length ? { status: "success", data } : { status: "empty" });
    } catch {
      setState({
        status: "error",
        error: "Não foi possível carregar os dispositivos.",
      });
    }
  }, [query]);

  useEffect(() => {
    const id = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(id);
  }, [load]);

  return { state, query, setQuery, reload: load };
}

export function useDevice(deviceId: string) {
  const [state, setState] = useState<AsyncState<Device>>({ status: "loading" });

  const load = useCallback(async () => {
    setState({ status: "loading" });
    try {
      const device = await deviceService.get(deviceId);
      setState(device ? { status: "success", data: device } : { status: "empty" });
    } catch {
      setState({
        status: "error",
        error: "Não foi possível carregar o dispositivo.",
      });
    }
  }, [deviceId]);

  useEffect(() => {
    const id = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(id);
  }, [load]);

  return { state, reload: load };
}
