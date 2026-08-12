"use client";

import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { ErrorState, LoadingState } from "@/components/ui/AsyncState";
import { PageHeader } from "@/components/ui/PageHeader";
import ui from "@/components/ui/ui.module.css";
import { formatDateTimeBR } from "@/utils/formatters";
import { useDevice } from "../hooks/use-devices";

export function DeviceDetails({ deviceId }: { deviceId: string }) {
  const { state, reload } = useDevice(deviceId);

  if (state.status === "loading") {
    return <LoadingState label="Carregando dispositivo…" />;
  }

  if (state.status === "error") {
    return <ErrorState message={state.error} onRetry={reload} />;
  }

  if (state.status === "empty") {
    return notFound();
  }

  const device = state.data;

  return (
    <>
      <PageHeader
        title={device.name ?? device.device_id}
        description={`Detalhes do ponto de medição ${device.device_id}`}
        actions={
          <Link className={ui.button} href="/devices">
            Voltar
          </Link>
        }
      />
      <div className={`${ui.grid} ${ui.twoColumns}`}>
        <Card className={ui.section}>
          <div className={ui.sectionHeader}>
            <div>
              <h2>Cadastro</h2>
              <p>Campos compatíveis com DeviceResponse da API</p>
            </div>
            <Badge tone={device.is_active ? "ok" : "neutral"}>
              {device.is_active ? "Ativo" : "Inativo"}
            </Badge>
          </div>
          <dl>
            <dt>Identificador</dt>
            <dd>{device.device_id}</dd>
            <dt>Tensão nominal</dt>
            <dd>{device.nominal_voltage} V</dd>
            <dt>Prefixo da chave</dt>
            <dd>{device.api_key_prefix ?? "Indisponível"}</dd>
            <dt>Criado em</dt>
            <dd>{formatDateTimeBR(device.created_at)}</dd>
          </dl>
        </Card>
        <Card className={ui.section}>
          <h2>Segurança</h2>
          <p>
            Chaves completas nunca são exibidas novamente pela API. A futura rotação deverá ocorrer
            por uma camada administrativa segura, fora do navegador.
          </p>
        </Card>
      </div>
    </>
  );
}
