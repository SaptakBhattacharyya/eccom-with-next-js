"use client";

import { ErrorFallback } from "@/components/ui/ErrorFallback";

export default function RootError({
  error,
  retry,
  reset,
}: {
  error: unknown;
  retry: () => void;
  reset: () => void;
}) {
  return (
    <div className="px-4 py-12">
      <ErrorFallback
        title="Unable to render page"
        error={error}
        retry={retry}
        reset={reset}
      />
    </div>
  );
}
