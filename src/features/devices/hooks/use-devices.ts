"use client";

import { useCallback, useEffect, useState } from "react";
import { selectDataService } from "@/lib/data-source";
import type { AsyncState } from "@/lib/result";
import { normalizeApiError } from "@/lib/api/api-error";
import { mockDeviceService, remoteDeviceService } from "../services/device.service";
import type { Device, DeviceCreate, DeviceCredentials, DevicePage, DeviceQuery } from "../types";

const deviceService = selectDataService(mockDeviceService, remoteDeviceService);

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
  const [actionError, setActionError] = useState<string | null>(null);
  const [generatedApiKey, setGeneratedApiKey] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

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

  const setActive = useCallback(
    async (isActive: boolean) => {
      setActionLoading(true);
      setActionError(null);

      try {
        if (isActive) {
          await deviceService.update(deviceId, { is_active: true });
        } else {
          await deviceService.deactivate(deviceId);
        }
        await load();
      } catch (error) {
        setActionError(normalizeApiError(error).message);
      } finally {
        setActionLoading(false);
      }
    },
    [deviceId, load],
  );

  const rotateApiKey = useCallback(async () => {
    setActionLoading(true);
    setActionError(null);
    setGeneratedApiKey(null);

    try {
      const credentials = await deviceService.rotateApiKey(deviceId);
      setGeneratedApiKey(credentials.api_key);
      await load();
    } catch (error) {
      setActionError(normalizeApiError(error).message);
    } finally {
      setActionLoading(false);
    }
  }, [deviceId, load]);

  return {
    state,
    reload: load,
    setActive,
    rotateApiKey,
    actionError,
    actionLoading,
    generatedApiKey,
  };
}

export function useCreateDevice() {
  const [state, setState] = useState<AsyncState<DeviceCredentials>>({
    status: "empty",
  });

  const create = useCallback(async (payload: DeviceCreate) => {
    setState({ status: "loading" });

    try {
      const device = await deviceService.create(payload);
      setState({ status: "success", data: device });
      return device;
    } catch (error) {
      const normalized = normalizeApiError(error);
      setState({ status: "error", error: normalized.message });
      return null;
    }
  }, []);

  const reset = useCallback(() => setState({ status: "empty" }), []);
  return { state, create, reset };
}
