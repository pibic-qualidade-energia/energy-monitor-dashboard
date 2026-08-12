import type { LucideIcon } from "lucide-react";
import { Card } from "./Card";
import styles from "./ui.module.css";

export interface MetricCardProps {
  label: string;
  value: string;
  unit?: string;
  state?: string;
  updatedAt?: string;
  icon: LucideIcon;
}

export function MetricCard({ label, value, unit, state, updatedAt, icon: Icon }: MetricCardProps) {
  return (
    <Card className={styles.metric}>
      <div className={styles.metricTop}>
        <span>{label}</span>
        <span className={styles.metricIcon}>
          <Icon size={18} aria-hidden="true" />
        </span>
      </div>
      <strong className={styles.metricValue}>
        {value} {unit && <span className={styles.metricUnit}>{unit}</span>}
      </strong>
      <div className={styles.metricMeta}>
        <span>{state ?? "Leitura atual"}</span>
        {updatedAt && <time>{updatedAt}</time>}
      </div>
    </Card>
  );
}
