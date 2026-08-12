"use client";

import { ErrorState } from "@/components/ui/AsyncState";

export default function DashboardError({ reset }: { error: Error; reset: () => void }) {
  return <ErrorState message="O dashboard encontrou um erro inesperado." onRetry={reset} />;
}
