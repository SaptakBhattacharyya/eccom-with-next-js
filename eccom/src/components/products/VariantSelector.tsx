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
          <p className="mb-2 text-xs font-semibold text-[#575A55]">
            {group.label}:{" "}
            <span className="font-bold text-[#1A1D1B]">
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
                    "rounded-full border px-4 py-1.5 text-xs font-medium transition-colors",
                    active
                      ? "border-[#143A2A] bg-[#E3EFE7] font-semibold text-[#143A2A]"
                      : "border-[#E6DFD3] bg-white text-[#575A55] hover:border-[#143A2A]/50",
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
