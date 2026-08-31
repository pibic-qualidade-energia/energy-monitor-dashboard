"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import ui from "@/components/ui/ui.module.css";
import { DATA_SOURCE } from "@/lib/data-source";
import { BFF_API_BASE_PATH } from "@/lib/env";
import styles from "./monitoring.module.css";

type SettingsTab = "data" | "refresh" | "accessibility" | "session";

const tabs: Array<{ id: SettingsTab; label: string }> = [
  { id: "data", label: "Dados e conexão" },
  { id: "refresh", label: "Atualização" },
  { id: "accessibility", label: "Acessibilidade" },
  { id: "session", label: "Sessão" },
];

export function SettingsView() {
  const [tab, setTab] = useState<SettingsTab>("data");
  const [refresh, setRefresh] = useState("30");
  const [saved, setSaved] = useState(false);

  function selectTab(nextTab: SettingsTab) {
    setTab(nextTab);
    setSaved(false);
  }

  function saveRefresh() {
    window.sessionStorage.setItem("energialab.refresh-seconds", refresh);
    setSaved(true);
  }

  return (
    <>
      <PageHeader
        title="Configurações"
        description="Preferências locais da interface e preparação da futura integração."
      />
      <div className={styles.settings}>
        <nav className={styles.settingsNav} aria-label="Seções das configurações">
          {tabs.map((item) => (
            <button
              type="button"
              aria-current={tab === item.id ? "page" : undefined}
              className={tab === item.id ? styles.active : ""}
              key={item.id}
              onClick={() => selectTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <Card className={ui.section}>
          {tab === "data" && (
            <>
              <h2>Fonte de dados</h2>
              <div className={ui.notice}>
                {DATA_SOURCE === "remote"
                  ? "Modo integrado ativo. A chave administrativa permanece no servidor."
                  : "Modo demonstração ativo. Nenhuma API externa é chamada."}
              </div>
              <div className={ui.field}>
                <label htmlFor="api-url">Endpoint usado pelo navegador</label>
                <input id="api-url" className={ui.input} value={BFF_API_BASE_PATH} readOnly />
                <small>A FastAPI e suas credenciais não são expostas ao navegador.</small>
              </div>
            </>
          )}
          {tab === "refresh" && (
            <>
              <h2>Atualização dos indicadores</h2>
              <div className={ui.field}>
                <label htmlFor="refresh">Atualização automática</label>
                <select
                  id="refresh"
                  className={ui.select}
                  value={refresh}
                  onChange={(event) => {
                    setRefresh(event.target.value);
                    setSaved(false);
                  }}
                >
                  <option value="30">30 segundos</option>
                  <option value="60">1 minuto</option>
                  <option value="300">5 minutos</option>
                </select>
              </div>
              <Button variant="primary" onClick={saveRefresh}>
                Salvar preferência local
              </Button>
              {saved && <p role="status">Preferência salva para esta sessão.</p>}
            </>
          )}
          {tab === "accessibility" && (
            <>
              <h2>Acessibilidade</h2>
              <p className={styles.prose}>
                A interface respeita as preferências do navegador, oferece foco visível, labels
                associados aos campos e navegação por teclado. Os estados também são descritos em
                texto, sem depender apenas de cores.
              </p>
            </>
          )}
          {tab === "session" && (
            <>
              <h2>Sessão</h2>
              <div className={ui.notice}>
                {DATA_SOURCE === "remote"
                  ? "A sessão integrada usa cookie HTTP-only. Use o botão “Sair” para encerrá-la."
                  : "A sessão demonstrativa existe apenas nesta aba. Use o botão “Sair” para encerrá-la."}
              </div>
            </>
          )}
        </Card>
      </div>
    </>
  );
}
