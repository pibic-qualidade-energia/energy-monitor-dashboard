import { AlertTriangle, Inbox } from "lucide-react";
import { Button } from "./Button";
import { Card } from "./Card";
import styles from "./ui.module.css";

export function LoadingState({ label = "Carregando dados…" }: { label?: string }) {
  return (
    <Card className={styles.state}>
      <div className={styles.stateContent} role="status">
        <div className={styles.spinner} />
        <p>{label}</p>
      </div>
    </Card>
  );
}

export function EmptyState({
  title = "Nenhum dado encontrado",
  description,
}: {
  title?: string;
  description: string;
}) {
  return (
    <Card className={styles.state}>
      <div className={styles.stateContent}>
        <Inbox className={styles.stateIcon} aria-hidden="true" />
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
    </Card>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <Card className={styles.state}>
      <div className={styles.stateContent} role="alert">
        <AlertTriangle className={styles.stateIcon} aria-hidden="true" />
        <h2>Não foi possível carregar</h2>
        <p>{message}</p>
        {onRetry && (
          <Button variant="primary" onClick={onRetry}>
            Tentar novamente
          </Button>
        )}
      </div>
    </Card>
  );
}
