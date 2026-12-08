"use client";

import { ErrorFallback } from "@/components/ui/ErrorFallback";

export default function AccountError({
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
      title="Account page unavailable"
      description="Could not load your account details. Please try again."
      error={error}
      retry={retry}
      reset={reset}
      backHref="/orders"
      backLabel="My Orders"
    />
  );
}
