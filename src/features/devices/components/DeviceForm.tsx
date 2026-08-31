"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import ui from "@/components/ui/ui.module.css";
import { DATA_SOURCE } from "@/lib/data-source";
import { useCreateDevice } from "../hooks/use-devices";

export function DeviceForm() {
  const [deviceId, setDeviceId] = useState("");
  const [name, setName] = useState("");
  const { state, create, reset } = useCreateDevice();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await create({
      device_id: deviceId.trim(),
      name: name.trim() || null,
      nominal_voltage: 220,
    });
  }

  return (
    <>
      <PageHeader
        title="Novo dispositivo"
        description={
          DATA_SOURCE === "remote"
            ? "Cadastre um dispositivo na API de energia."
            : "Cadastre um dispositivo temporário no modo demonstração."
        }
      />
      <Card className={ui.section}>
        <form onSubmit={submit}>
          <div className={ui.field}>
            <label htmlFor="device-id">Identificador do dispositivo</label>
            <input
              className={ui.input}
              id="device-id"
              required
              minLength={3}
              maxLength={100}
              pattern="[A-Za-z0-9._-]+"
              title="Use apenas letras, números, ponto, hífen ou sublinhado."
              value={deviceId}
              onChange={(event) => {
                setDeviceId(event.target.value);
                reset();
              }}
            />
          </div>
          <div className={ui.field}>
            <label htmlFor="name">Nome</label>
            <input
              className={ui.input}
              id="name"
              maxLength={150}
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                reset();
              }}
            />
          </div>
          <div className={ui.field}>
            <label htmlFor="voltage">Tensão nominal</label>
            <select className={ui.select} id="voltage" disabled>
              <option value="220">220 V</option>
            </select>
          </div>
          <div className={ui.actions}>
            <Link href="/devices" className={ui.button}>
              Cancelar
            </Link>
            <Button variant="primary" type="submit" disabled={state.status === "loading"}>
              {state.status === "loading" ? "Salvando…" : "Salvar"}
            </Button>
          </div>
          {state.status === "error" && <p role="alert">{state.error}</p>}
          {state.status === "success" && (
            <div className={ui.notice} role="status">
              <div>
                <strong>Dispositivo cadastrado.</strong>
                <p>
                  Copie agora a chave da placa. Ela não poderá ser recuperada depois, somente
                  rotacionada.
                </p>
                <code>{state.data.api_key}</code>
              </div>
            </div>
          )}
        </form>
      </Card>
    </>
  );
}
