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
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#1A1D1B]">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1 text-sm text-[#646862]">{subtitle}</p>
          )}
        </div>
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="text-xs font-medium text-[#767A73] hover:text-[#143A2A] hover:underline"
        >
          {expanded ? "Hide catalog" : "Show catalog"}
        </button>
      </div>
      {expanded && <div>{children}</div>}
    </section>
  );
}
