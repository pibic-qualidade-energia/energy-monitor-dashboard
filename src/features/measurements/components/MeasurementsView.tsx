"use client";

import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/AsyncState";
import { PageHeader } from "@/components/ui/PageHeader";
import ui from "@/components/ui/ui.module.css";
import {
  formatCurrent,
  formatDateTimeBR,
  formatFrequency,
  formatVoltage,
} from "@/utils/formatters";
import { useMeasurements } from "../hooks/use-measurements";

export function MeasurementsView() {
  const vm = useMeasurements();
  const page = vm.state.status === "success" ? vm.state.data : null;

  return (
    <>
      <PageHeader
        title="Medições"
        description="Consulte o histórico recebido dos dispositivos, com paginação e filtros compatíveis com a API."
        actions={
          <Button onClick={vm.reload}>
            <RefreshCw size={15} />
            Atualizar
          </Button>
        }
      />

      <Card className={ui.toolbar}>
        <div className={`${ui.field} ${ui.fieldGrow}`}>
          <label htmlFor="measurement-device">Dispositivo</label>
          <select
            id="measurement-device"
            className={ui.select}
            value={vm.query.device_id ?? ""}
            onChange={(event) =>
              vm.setQuery({
                ...vm.query,
                device_id: event.target.value || undefined,
              })
            }
          >
            <option value="">Todos</option>
            {vm.devices.map((device) => (
              <option key={device.device_id} value={device.device_id}>
                {device.name} · {device.device_id}
              </option>
            ))}
          </select>
        </div>
        <div className={ui.field}>
          <label htmlFor="measurement-start">Início</label>
          <input
            id="measurement-start"
            className={ui.input}
            type="datetime-local"
            onChange={(event) =>
              vm.setQuery({
                ...vm.query,
                start_at: event.target.value
                  ? new Date(event.target.value).toISOString()
                  : undefined,
              })
            }
          />
        </div>
        <div className={ui.field}>
          <label htmlFor="measurement-end">Fim</label>
          <input
            id="measurement-end"
            className={ui.input}
            type="datetime-local"
            onChange={(event) =>
              vm.setQuery({
                ...vm.query,
                end_at: event.target.value ? new Date(event.target.value).toISOString() : undefined,
              })
            }
          />
        </div>
      </Card>

      {vm.state.status === "loading" && <LoadingState label="Carregando medições…" />}
      {vm.state.status === "error" && <ErrorState message={vm.state.error} onRetry={vm.reload} />}
      {vm.state.status === "empty" && (
        <EmptyState description="Não existem medições no período selecionado." />
      )}
      {page && (
        <Card>
          <div className={ui.tableWrap}>
            <table className={ui.table}>
              <thead>
                <tr>
                  <th>Data e hora</th>
                  <th>Dispositivo</th>
                  <th>Tensão</th>
                  <th>Corrente</th>
                  <th>Frequência</th>
                  <th>Conformidade</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {page.items.map((item) => (
                  <tr key={item.id}>
                    <td>{formatDateTimeBR(item.measured_at)}</td>
                    <td>{item.device_id}</td>
                    <td>{formatVoltage(item.voltage_rms)}</td>
                    <td>{formatCurrent(item.current_rms)}</td>
                    <td>{formatFrequency(item.frequency_hz)}</td>
                    <td>
                      <Badge
                        tone={
                          item.voltage_status === "adequate"
                            ? "ok"
                            : item.voltage_status === "precarious"
                              ? "warning"
                              : "critical"
                        }
                      >
                        {item.voltage_status === "adequate"
                          ? "Adequada"
                          : item.voltage_status === "precarious"
                            ? "Precária"
                            : "Crítica"}
                      </Badge>
                    </td>
                    <td>
                      <Link href={`/measurements/${item.id}`}>Detalhes</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className={ui.actions}>
            <Button
              disabled={!page.has_previous}
              onClick={() =>
                vm.setQuery({
                  ...vm.query,
                  page: Math.max(1, page.page - 1),
                })
              }
            >
              Página anterior
            </Button>
            <span>
              Página {page.page} de {page.total_pages}
            </span>
            <Button
              disabled={!page.has_next}
              onClick={() =>
                vm.setQuery({
                  ...vm.query,
                  page: page.page + 1,
                })
              }
            >
              Próxima página
            </Button>
          </div>
        </Card>
      )}
    </>
  );
}
