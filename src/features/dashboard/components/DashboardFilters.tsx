import type { Dispatch, SetStateAction } from "react";
import type { Device } from "@/features/devices/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import ui from "@/components/ui/ui.module.css";
import type { DashboardFilters as DashboardFilterValues } from "../types";

interface DashboardFiltersProps {
  devices: Device[];
  filters: DashboardFilterValues;
  setFilters: Dispatch<SetStateAction<DashboardFilterValues>>;
  filterError: string | null;
  onClear: () => void;
  onApply: () => void;
}

export function DashboardFilters({
  devices,
  filters,
  setFilters,
  filterError,
  onClear,
  onApply,
}: DashboardFiltersProps) {
  return (
    <Card className={ui.toolbar}>
      <div className={`${ui.field} ${ui.fieldGrow}`}>
        <label htmlFor="device">Dispositivo</label>
        <select
          id="device"
          className={ui.select}
          value={filters.deviceId}
          onChange={(event) => setFilters({ ...filters, deviceId: event.target.value })}
        >
          {devices.map((device) => (
            <option key={device.device_id} value={device.device_id}>
              {device.name} · {device.device_id}
            </option>
          ))}
        </select>
      </div>
      <div className={ui.field}>
        <label htmlFor="period">Período</label>
        <select
          id="period"
          className={ui.select}
          value={filters.period}
          onChange={(event) =>
            setFilters({
              ...filters,
              period: event.target.value as DashboardFilterValues["period"],
            })
          }
        >
          <option value="24h">Últimas 24 horas</option>
          <option value="7d">Últimos 7 dias</option>
          <option value="30d">Últimos 30 dias</option>
          <option value="custom">Personalizado</option>
        </select>
      </div>
      {filters.period === "custom" && (
        <>
          <div className={ui.field}>
            <label htmlFor="start">Data inicial</label>
            <input
              id="start"
              className={ui.input}
              type="date"
              value={filters.startDate}
              onChange={(event) => setFilters({ ...filters, startDate: event.target.value })}
            />
          </div>
          <div className={ui.field}>
            <label htmlFor="end">Data final</label>
            <input
              id="end"
              className={ui.input}
              type="date"
              value={filters.endDate}
              onChange={(event) => setFilters({ ...filters, endDate: event.target.value })}
            />
          </div>
        </>
      )}
      <div className={ui.field}>
        <label htmlFor="interval">Agregação</label>
        <select
          id="interval"
          className={ui.select}
          value={filters.interval}
          onChange={(event) =>
            setFilters({
              ...filters,
              interval: event.target.value as DashboardFilterValues["interval"],
            })
          }
        >
          <option value="10m">10 minutos</option>
          <option value="1h">1 hora</option>
          <option value="1d">1 dia</option>
        </select>
      </div>
      <Button onClick={onClear}>Limpar</Button>
      <Button variant="primary" onClick={onApply}>
        Aplicar filtros
      </Button>
      {filterError && (
        <span className={ui.fieldError} role="alert">
          {filterError}
        </span>
      )}
    </Card>
  );
}
