"use client";

interface QuantitySelectorProps {
  quantity: number;
  maxStock: number;
  onChange: (nextQuantity: number) => void;
}

export function QuantitySelector({
  quantity,
  maxStock,
  onChange,
}: QuantitySelectorProps) {
  const maxAllowed = Math.max(1, maxStock);

  return (
    <div className="inline-flex items-center rounded-full border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900">
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={quantity <= 1}
        onClick={() => onChange(Math.max(1, quantity - 1))}
        className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:text-slate-200 dark:hover:bg-slate-800"
      >
        -
      </button>
      <span className="min-w-8 text-center text-sm font-semibold text-slate-900 dark:text-white">
        {quantity}
      </span>
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={quantity >= maxAllowed}
        onClick={() => onChange(Math.min(maxAllowed, quantity + 1))}
        className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:text-slate-200 dark:hover:bg-slate-800"
      >
        +
      </button>
    </div>
  );
}
