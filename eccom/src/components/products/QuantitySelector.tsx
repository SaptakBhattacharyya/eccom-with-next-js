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
    <div className="inline-flex items-center rounded-full border border-[#E6DFD3] bg-white p-1">
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={quantity <= 1}
        onClick={() => onChange(Math.max(1, quantity - 1))}
        className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold text-[#1A1D1B] hover:bg-[#EFEAE0] disabled:opacity-40"
      >
        -
      </button>
      <span className="min-w-8 text-center text-sm font-semibold text-[#1A1D1B]">
        {quantity}
      </span>
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={quantity >= maxAllowed}
        onClick={() => onChange(Math.min(maxAllowed, quantity + 1))}
        className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold text-[#1A1D1B] hover:bg-[#EFEAE0] disabled:opacity-40"
      >
        +
      </button>
    </div>
  );
}
