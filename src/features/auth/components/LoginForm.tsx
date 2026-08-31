"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Zap } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { isRemoteDataSource } from "@/lib/data-source";
import { useAuth } from "../hooks/use-auth";
import styles from "./login.module.css";

export function validateLogin(email: string, password: string): string | null {
  if (!/^\S+@\S+\.\S+$/.test(email)) return "Informe um e-mail válido.";
  if (password.length < 8) return "A senha deve ter pelo menos 8 caracteres.";
  return null;
}

export function resolveLoginRedirect(next: string | null): string {
  if (!next || !next.startsWith("/") || next.startsWith("//")) {
    return "/dashboard";
  }

  return next;
}

export function LoginForm() {
  const [email, setEmail] = useState(isRemoteDataSource ? "" : "gestor@energialab.com");
  const [password, setPassword] = useState(isRemoteDataSource ? "" : "energia2026");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { login, session, ready } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (ready && session) {
      router.replace("/dashboard");
    }
  }, [ready, router, session]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const validation = validateLogin(email, password);
    setError(validation);
    if (validation) return;
    setLoading(true);

    try {
      await login({ email, password });
      router.replace(resolveLoginRedirect(searchParams.get("next")));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível entrar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.page}>
      <section className={styles.visual}>
        <div className={styles.brand}>
          <span className={styles.mark}>
            <Zap aria-hidden="true" />
          </span>
          <div>
            <strong>EnergiaLab</strong>
            <div>Monitoramento inteligente</div>
          </div>
        </div>
        <div className={styles.copy}>
          <h1>Energia confiável sustenta o seu negócio.</h1>
          <p>
            Acompanhe oscilações, anomalias e indicadores elétricos antes que se tornem um risco
            operacional.
          </p>
          <div className={styles.signal} aria-hidden="true">
            {[35, 52, 44, 68, 61, 80, 73, 92, 78, 65, 86, 70, 94, 83, 98, 74, 88, 96].map(
              (height, index) => (
                <i key={index} style={{ height: `${height}%` }} />
              ),
            )}
          </div>
        </div>
        <div className={styles.foot}>
          Plataforma experimental de apoio à decisão. Não substitui laudos técnicos oficiais.
        </div>
      </section>
      <section className={styles.panel}>
        <Card className={styles.form}>
          <h2>Acessar plataforma</h2>
          <p>Entre com seu perfil para consultar os dispositivos e indicadores da empresa.</p>
          <form onSubmit={submit} noValidate>
            <div className={styles.field}>
              <label htmlFor="email">E-mail</label>
              <input
                id="email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-invalid={Boolean(error)}
              />
            </div>
            <div className={styles.field}>
              <label htmlFor="password">Senha</label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                aria-invalid={Boolean(error)}
              />
            </div>
            {error && (
              <div className={styles.error} role="alert">
                {error}
              </div>
            )}
            <Button className={styles.submit} variant="primary" type="submit" disabled={loading}>
              {loading ? "Entrando…" : "Entrar"}
            </Button>
          </form>
          {!isRemoteDataSource && (
            <div className={styles.demo}>
              <strong>Acesso demonstrativo</strong>
              <br />
              gestor@energialab.com · energia2026
            </div>
          )}
        </Card>
      </section>
    </div>
  );
}
