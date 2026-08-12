"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bell,
  BookOpen,
  Building2,
  ChartNoAxesCombined,
  FileText,
  Gauge,
  Info,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  TestTubeDiagonal,
  X,
  Zap,
} from "lucide-react";
import { useAuth } from "@/features/auth/hooks/use-auth";
import styles from "./shell.module.css";

const groups = [
  {
    label: "Principal",
    items: [
      { href: "/dashboard", label: "Visão geral", icon: Gauge },
      { href: "/devices", label: "Dispositivos", icon: Building2 },
      { href: "/measurements", label: "Medições", icon: Activity },
      {
        href: "/analytics",
        label: "Gráficos e análises",
        icon: ChartNoAxesCombined,
      },
    ],
  },
  {
    label: "Monitoramento",
    items: [
      { href: "/compliance", label: "Conformidade", icon: ShieldCheck },
      { href: "/anomalies", label: "Anomalias", icon: BarChart3 },
      {
        href: "/alerts",
        label: "Alertas e eventos",
        icon: AlertTriangle,
      },
      { href: "/reports", label: "Relatórios", icon: FileText },
    ],
  },
  {
    label: "Ferramentas",
    items: [
      {
        href: "/simulator",
        label: "Simulador",
        icon: TestTubeDiagonal,
      },
      { href: "/api-docs", label: "Contrato da API", icon: BookOpen },
    ],
  },
  {
    label: "Sistema",
    items: [
      { href: "/settings", label: "Configurações", icon: Settings },
      { href: "/about", label: "Sobre o projeto", icon: Info },
    ],
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { session, logout } = useAuth();
  const [open, setOpen] = useState(false);

  // Fecha o drawer quando a rota muda; sincroniza estado local com a navegação externa.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setOpen(false), [pathname]);

  const current =
    groups.flatMap((group) => group.items).find((item) => pathname.startsWith(item.href))?.label ??
    "EnergiaLab";

  return (
    <div className={styles.shell}>
      {open && (
        <button
          className={styles.backdrop}
          aria-label="Fechar menu"
          onClick={() => setOpen(false)}
        />
      )}
      <aside
        className={`${styles.sidebar} ${open ? styles.sidebarOpen : ""}`}
        aria-label="Navegação principal"
      >
        <div className={styles.brand}>
          <span className={styles.mark}>
            <Zap size={22} aria-hidden="true" />
          </span>
          <span className={styles.brandText}>
            <strong>EnergiaLab</strong>
            <small>Monitoramento de Energia</small>
          </span>
        </div>
        <nav className={styles.nav}>
          {groups.map((group) => (
            <div className={styles.group} key={group.label}>
              <span className={styles.groupLabel}>{group.label}</span>
              {group.items.map(({ href, label, icon: Icon }) => (
                <Link
                  aria-current={pathname.startsWith(href) ? "page" : undefined}
                  className={`${styles.navLink} ${pathname.startsWith(href) ? styles.active : ""}`}
                  href={href}
                  key={href}
                >
                  <Icon size={17} aria-hidden="true" />
                  <span>{label}</span>
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <div className={styles.sideFooter}>Versão 1.0 · Projeto acadêmico e operacional</div>
      </aside>
      <div className={styles.main}>
        <header className={styles.topbar}>
          <div className={styles.topActions}>
            <button
              className={`${styles.iconButton} ${styles.menuButton}`}
              aria-label={open ? "Fechar menu" : "Abrir menu"}
              onClick={() => setOpen(!open)}
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
            <div className={styles.breadcrumbs}>
              <span>EnergiaLab</span>
              <span>/</span>
              <strong>{current}</strong>
            </div>
          </div>
          <div className={styles.topActions}>
            <Link className={styles.iconButton} href="/alerts" aria-label="Abrir alertas e eventos">
              <Bell size={17} />
            </Link>
            <span className={styles.user}>
              <strong>{session?.name}</strong>
              <small>
                {session?.role === "owner"
                  ? "Proprietário"
                  : session?.role === "manager"
                    ? "Gestor"
                    : "Analista"}
              </small>
            </span>
            <span className={styles.avatar} aria-hidden="true">
              {session?.name
                .split(" ")
                .map((part) => part[0])
                .slice(0, 2)
                .join("")}
            </span>
            <button className={styles.iconButton} aria-label="Sair" onClick={logout}>
              <LogOut size={17} />
            </button>
          </div>
        </header>
        <main className={styles.content}>{children}</main>
      </div>
    </div>
  );
}
