import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import ui from "@/components/ui/ui.module.css";
import styles from "./monitoring.module.css";

export function AboutView() {
  return (
    <>
      <PageHeader
        title="Sobre o projeto"
        description="Propósito, arquitetura e limites da plataforma."
      />
      <Card className={styles.flow}>
        <span>ESP32-S3</span>
        <b aria-hidden="true">→</b>
        <span>API FastAPI</span>
        <b aria-hidden="true">→</b>
        <span>PostgreSQL</span>
        <b aria-hidden="true">→</b>
        <span>Classificação</span>
        <b aria-hidden="true">→</b>
        <span>Dashboard</span>
      </Card>
      <div className={`${ui.grid} ${ui.twoColumns}`} style={{ marginTop: 14 }}>
        <Card className={ui.section}>
          <h2>Objetivo</h2>
          <p className={styles.prose}>
            Apoiar proprietários e gestores no acompanhamento de grandezas elétricas que podem
            afetar a continuidade operacional de pequenas e médias empresas.
          </p>
          <h2>Grandezas</h2>
          <p className={styles.prose}>
            Tensão RMS, corrente RMS, frequência, ângulo de fase, fator de potência, potência
            aparente e potência ativa.
          </p>
        </Card>
        <Card className={ui.section}>
          <h2>Limitações</h2>
          <ul className={styles.prose}>
            <li>Não prevê quedas de energia.</li>
            <li>Não determina causas de anomalias.</li>
            <li>Não substitui analisadores homologados.</li>
            <li>Alertas externos ainda dependem de evolução do backend.</li>
          </ul>
        </Card>
      </div>
    </>
  );
}
