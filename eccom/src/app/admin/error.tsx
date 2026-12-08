"use client";

import { ErrorFallback } from "@/components/ui/ErrorFallback";

export default function AdminError({
  error,
  retry,
  reset,
}: {
  error: unknown;
  retry: () => void;
  reset: () => void;
}) {
  return (
    <ErrorFallback
      title="Admin panel error"
      description="Could not load admin data."
      error={error}
      retry={retry}
      reset={reset}
      backHref="/admin"
      backLabel="Reload dashboard"
    />
  );
}
