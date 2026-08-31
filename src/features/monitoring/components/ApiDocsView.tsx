"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import ui from "@/components/ui/ui.module.css";
import styles from "./monitoring.module.css";

type ApiDocsTab = "endpoints" | "params" | "security" | "limits";

const endpoints = [
  "GET /api/v1/health",
  "GET /api/v1/health/database",
  "POST /api/v1/devices",
  "GET /api/v1/devices",
  "GET /api/v1/devices/{device_id}",
  "PATCH /api/v1/devices/{device_id}",
  "DELETE /api/v1/devices/{device_id}",
  "POST /api/v1/devices/{device_id}/rotate-api-key",
  "POST /api/v1/measurements",
  "POST /api/v1/measurements/batch",
  "GET /api/v1/measurements",
  "GET /api/v1/measurements/aggregates",
  "GET /api/v1/measurements/{measurement_id}",
  "GET /api/v1/dashboard/summary",
];

const tabs: Array<{ id: ApiDocsTab; label: string }> = [
  { id: "endpoints", label: "Endpoints" },
  { id: "params", label: "Parâmetros" },
  { id: "security", label: "Segurança" },
  { id: "limits", label: "Limitações" },
];

export function ApiDocsView() {
  const [tab, setTab] = useState<ApiDocsTab>("endpoints");

  return (
    <>
      <PageHeader
        title="Contrato da API"
        description="Contrato da FastAPI usado pela integração do dashboard."
      />
      <div className={styles.tabs} role="tablist" aria-label="Contrato da API">
        {tabs.map((item) => (
          <button
            type="button"
            id={`api-docs-tab-${item.id}`}
            role="tab"
            aria-controls={`api-docs-panel-${item.id}`}
            aria-selected={tab === item.id}
            className={tab === item.id ? styles.active : ""}
            key={item.id}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <Card
        className={ui.section}
        id={`api-docs-panel-${tab}`}
        role="tabpanel"
        aria-labelledby={`api-docs-tab-${tab}`}
      >
        {tab === "endpoints" && (
          <>
            {endpoints.map((endpoint) => (
              <code className={styles.endpoint} key={endpoint}>
                {endpoint}
              </code>
            ))}
          </>
        )}
        {tab === "params" && (
          <div className={styles.prose}>
            <h2>Consultas</h2>
            <p>
              Dispositivos: <code>search</code>, <code>is_active</code>, <code>page</code>,{" "}
              <code>page_size</code> e <code>sort_order</code>.
            </p>
            <p>
              Medições: <code>device_id</code>, <code>start_at</code>, <code>end_at</code>,
              paginação e ordenação. Datas devem ser ISO 8601 com fuso.
            </p>
            <p>
              Agregações: intervalos aceitos <code>10m</code>, <code>1h</code> e <code>1d</code>,
              com timezone IANA.
            </p>
          </div>
        )}
        {tab === "security" && (
          <div className={styles.prose}>
            <h2>Cabeçalhos existentes</h2>
            <p>
              <code>X-Admin-Key</code> protege consultas e gestão; <code>X-API-Key</code> autentica
              o dispositivo no envio. Nenhum deles é exposto ao navegador. O BFF injeta a chave
              administrativa no servidor após validar a sessão HTTP-only.
            </p>
          </div>
        )}
        {tab === "limits" && (
          <div className={styles.prose}>
            <h2>Recursos ainda ausentes</h2>
            <p>
              A API não possui autenticação de usuários, endpoints específicos de alertas, WhatsApp,
              e-mail ou relatórios. Essas áreas continuam derivadas ou demonstrativas no frontend.
            </p>
          </div>
        )}
      </Card>
    </>
  );
}
