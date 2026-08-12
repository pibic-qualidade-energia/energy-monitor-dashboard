"use client";

import Link from "next/link";
import { Plus, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/AsyncState";
import { PageHeader } from "@/components/ui/PageHeader";
import ui from "@/components/ui/ui.module.css";
import { formatDateTimeBR } from "@/utils/formatters";
import { useDevices } from "../hooks/use-devices";

export function DevicesView() {
  const vm = useDevices();

  return (
    <>
      <PageHeader
        title="Dispositivos"
        description="Gerencie os pontos de medição vinculados à empresa."
        actions={
          <>
            <Button onClick={vm.reload}>
              <RefreshCw size={15} />
              Atualizar
            </Button>
            <Link className={`${ui.button} ${ui.primary}`} href="/devices/new">
              <Plus size={15} />
              Novo dispositivo
            </Link>
          </>
        }
      />

      <Card className={ui.toolbar}>
        <div className={`${ui.field} ${ui.fieldGrow}`}>
          <label htmlFor="device-search">Buscar</label>
          <input
            id="device-search"
            className={ui.input}
            placeholder="Nome ou device_id"
            value={vm.query.search ?? ""}
            onChange={(event) => vm.setQuery({ ...vm.query, search: event.target.value })}
          />
        </div>
        <div className={ui.field}>
          <label htmlFor="active-status">Situação</label>
          <select
            id="active-status"
            className={ui.select}
            value={vm.query.is_active === undefined ? "all" : String(vm.query.is_active)}
            onChange={(event) =>
              vm.setQuery({
                ...vm.query,
                is_active: event.target.value === "all" ? undefined : event.target.value === "true",
              })
            }
          >
            <option value="all">Todos</option>
            <option value="true">Ativos</option>
            <option value="false">Inativos</option>
          </select>
        </div>
      </Card>

      {vm.state.status === "loading" && <LoadingState label="Carregando dispositivos…" />}
      {vm.state.status === "error" && <ErrorState message={vm.state.error} onRetry={vm.reload} />}
      {vm.state.status === "empty" && (
        <EmptyState description="Nenhum dispositivo corresponde aos filtros informados." />
      )}
      {vm.state.status === "success" && (
        <Card>
          <div className={ui.tableWrap}>
            <table className={ui.table}>
              <thead>
                <tr>
                  <th>Dispositivo</th>
                  <th>device_id</th>
                  <th>Tensão nominal</th>
                  <th>Situação</th>
                  <th>Atualizado em</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {vm.state.data.items.map((device) => (
                  <tr key={device.id}>
                    <td>
                      <strong>{device.name ?? "Sem nome"}</strong>
                    </td>
                    <td>
                      <code>{device.device_id}</code>
                    </td>
                    <td>{device.nominal_voltage} V</td>
                    <td>
                      <Badge tone={device.is_active ? "ok" : "neutral"}>
                        {device.is_active ? "Ativo" : "Inativo"}
                      </Badge>
                    </td>
                    <td>{formatDateTimeBR(device.updated_at)}</td>
                    <td>
                      <Link href={`/devices/${device.device_id}`}>Ver detalhes</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </>
  );
}
