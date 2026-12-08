"use client";

import { useState, type ReactNode } from "react";

interface ClientSectionWrapperProps {
  title: string;
  subtitle?: string;
  defaultOpen?: boolean;
  children: ReactNode;
}

/**
 * Client Component wrapping server-rendered content passed via children.
 */
export function ClientSectionWrapper({
  title,
  subtitle,
  defaultOpen = true,
  children,
}: ClientSectionWrapperProps) {
  const [expanded, setExpanded] = useState(defaultOpen);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/50">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {subtitle}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          {expanded ? "Collapse" : "Expand"}
        </button>
      </div>
      {expanded && <div className="mt-5">{children}</div>}
    </section>
  );
}
