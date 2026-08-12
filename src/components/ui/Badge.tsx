import styles from "./ui.module.css";

interface BadgeProps {
  children: React.ReactNode;
  tone?: "ok" | "warning" | "critical" | "neutral";
}

export function Badge({ children, tone = "neutral" }: BadgeProps) {
  return <span className={`${styles.badge} ${styles[tone]}`}>{children}</span>;
}
