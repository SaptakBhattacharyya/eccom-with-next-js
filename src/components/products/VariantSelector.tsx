"use client";

import { cn } from "@/lib/utils";
import type { ProductVariantGroup } from "@/types";

interface VariantSelectorProps {
  variants: ProductVariantGroup[];
  selected: Record<string, string>;
  onSelect: (groupLabel: string, option: string) => void;
}

export function VariantSelector({
  variants,
  selected,
  onSelect,
}: VariantSelectorProps) {
  if (variants.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      {variants.map((group) => (
        <div key={group.label}>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {group.label}:{" "}
            <span className="text-slate-900 dark:text-white">
              {selected[group.label] ?? group.options[0]}
            </span>
          </p>
          <div className="flex flex-wrap gap-2">
            {group.options.map((option) => {
              const active =
                (selected[group.label] ?? group.options[0]) === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => onSelect(group.label, option)}
                  className={cn(
                    "rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors",
                    active
                      ? "border-emerald-600 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300",
                  )}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
