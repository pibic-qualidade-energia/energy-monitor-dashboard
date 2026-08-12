"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import ui from "@/components/ui/ui.module.css";
import styles from "./monitoring.module.css";

export function SimulatorView() {
  const [sent, setSent] = useState(false);
  const [voltage, setVoltage] = useState("220.4");
  const payload = {
    device_id: "esp32-s3-001",
    sequence: 4012,
    measured_at: new Date().toISOString(),
    voltage_rms: Number(voltage),
    current_rms: 8.42,
    frequency_hz: 60.01,
    phase_angle_deg: 12.4,
    firmware_version: "0.1.0",
  };

  return (
    <>
      <PageHeader
        title="Simulador"
        description="Valide payloads compatíveis com MeasurementCreate sem chamar a API real."
      />
      <div className={`${ui.grid} ${ui.twoColumns}`}>
        <Card className={ui.section}>
          <div className={ui.field}>
            <label htmlFor="sim-voltage">Tensão RMS (V)</label>
            <input
              id="sim-voltage"
              className={ui.input}
              inputMode="decimal"
              value={voltage}
              onChange={(event) => {
                setVoltage(event.target.value);
                setSent(false);
              }}
            />
          </div>
          <div className={ui.field}>
            <label htmlFor="sim-current">Corrente RMS (A)</label>
            <input id="sim-current" className={ui.input} defaultValue="8.42" />
          </div>
          <div className={ui.actions}>
            <Button variant="primary" onClick={() => setSent(true)}>
              Validar no mock
            </Button>
          </div>
          {sent && (
            <p role="status">Payload validado localmente. Nenhuma requisição foi enviada.</p>
          )}
        </Card>
        <Card className={ui.section}>
          <h2>Payload</h2>
          <pre className={styles.endpoint}>{JSON.stringify(payload, null, 2)}</pre>
        </Card>
      </div>
    </>
  );
}
