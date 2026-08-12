import type { ReactNode } from "react";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/AsyncState";
import type { AsyncState } from "@/lib/result";

interface MonitoringDataStateProps<T> {
  state: AsyncState<T[]>;
  emptyDescription: string;
  onRetry: () => void;
  children: (data: T[]) => ReactNode;
}

export function MonitoringDataState<T>({
  state,
  emptyDescription,
  onRetry,
  children,
}: MonitoringDataStateProps<T>) {
  if (state.status === "loading") {
    return <LoadingState label="Carregando dados de monitoramento…" />;
  }

  if (state.status === "error") {
    return <ErrorState message={state.error} onRetry={onRetry} />;
  }

  if (state.status === "empty") {
    return <EmptyState description={emptyDescription} />;
  }

  return children(state.data);
}
