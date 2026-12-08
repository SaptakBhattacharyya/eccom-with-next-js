"use client";

import Link from "next/link";
import { useEffect } from "react";

interface ErrorFallbackProps {
  title?: string;
  description?: string;
  error: unknown;
  retry?: () => void;
  reset?: () => void;
  backHref?: string;
  backLabel?: string;
}

export function ErrorFallback({
  title = "Something went wrong",
  description = "An unexpected error occurred while loading this section.",
  error,
  retry,
  reset,
  backHref = "/",
  backLabel = "Go home",
}: ErrorFallbackProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const handleAction = () => {
    if (retry) {
      retry();
      return;
    }
    reset?.();
  };

  return (
    <div className="mx-auto my-12 max-w-lg rounded-2xl border border-rose-200 bg-rose-50/70 p-8 text-center dark:border-rose-900/60 dark:bg-rose-950/30">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">
        {title}
      </h2>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        {error instanceof Error && error.message ? error.message : description}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleAction}
          className="rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
        >
          Try again
        </button>
        <Link
          href={backHref}
          className="rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          {backLabel}
        </Link>
      </div>
    </div>
  );
}
