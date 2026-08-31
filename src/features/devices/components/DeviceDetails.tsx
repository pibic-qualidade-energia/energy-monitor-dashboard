"use client";

import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorState, LoadingState } from "@/components/ui/AsyncState";
import { PageHeader } from "@/components/ui/PageHeader";
import ui from "@/components/ui/ui.module.css";
import { formatDateTimeBR } from "@/utils/formatters";
import { useDevice } from "../hooks/use-devices";

export function DeviceDetails({ deviceId }: { deviceId: string }) {
  const { state, reload, setActive, rotateApiKey, actionError, actionLoading, generatedApiKey } =
    useDevice(deviceId);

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
            Chaves completas são exibidas apenas no cadastro ou na rotação. O BFF executa essas
            operações sem expor a chave administrativa.
          </p>
          <div className={ui.actions}>
            <Button
              variant={device.is_active ? "danger" : "primary"}
              disabled={actionLoading}
              onClick={() => void setActive(!device.is_active)}
            >
              {device.is_active ? "Desativar dispositivo" : "Reativar dispositivo"}
            </Button>
            <Button disabled={actionLoading} onClick={() => void rotateApiKey()}>
              Rotacionar chave da placa
            </Button>
          </div>
          {actionError && <p role="alert">{actionError}</p>}
          {generatedApiKey && (
            <div className={ui.notice} role="status">
              <div>
                <strong>Nova chave gerada. Copie-a agora:</strong>
                <br />
                <code>{generatedApiKey}</code>
              </div>
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
