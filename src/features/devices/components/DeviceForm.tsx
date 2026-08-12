"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import ui from "@/components/ui/ui.module.css";

export function DeviceForm() {
  const [saved, setSaved] = useState(false);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaved(true);
  };

  return (
    <>
      <PageHeader
        title="Novo dispositivo"
        description="Prepare o cadastro; no modo demonstração nenhum dado é enviado à API."
      />
      <Card className={ui.section}>
        <form onSubmit={submit}>
          <div className={ui.field}>
            <label htmlFor="device-id">device_id</label>
            <input
              className={ui.input}
              id="device-id"
              required
              pattern="[A-Za-z0-9._-]+"
              title="Use apenas letras, números, ponto, hífen ou sublinhado."
              onChange={() => setSaved(false)}
            />
          </div>
          <div className={ui.field}>
            <label htmlFor="name">Nome</label>
            <input
              className={ui.input}
              id="name"
              maxLength={120}
              onChange={() => setSaved(false)}
            />
          </div>
          <div className={ui.field}>
            <label htmlFor="voltage">Tensão nominal</label>
            <select className={ui.select} id="voltage">
              <option value="220">220 V</option>
            </select>
          </div>
          <div className={ui.actions}>
            <Link href="/devices" className={ui.button}>
              Cancelar
            </Link>
            <Button variant="primary" type="submit">
              Salvar demonstração
            </Button>
          </div>
          {saved && (
            <p role="status">Cadastro validado localmente. A integração está desativada.</p>
          )}
        </form>
      </Card>
    </>
  );
}
