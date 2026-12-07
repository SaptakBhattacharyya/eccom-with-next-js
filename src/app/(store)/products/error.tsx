"use client";

import { ErrorFallback } from "@/components/ui/ErrorFallback";

export default function ProductsError({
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
      title="Could not load products"
      description="There was a problem loading the product catalog from the database."
      error={error}
      retry={retry}
      reset={reset}
      backHref="/products"
      backLabel="Back to catalog"
    />
  );
}
