"use client";

import { ErrorState } from "@/components/ui/AsyncState";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return <ErrorState message="Ocorreu um erro inesperado nesta página." onRetry={reset} />;
}
