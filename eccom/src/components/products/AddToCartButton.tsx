"use client";

import { useState } from "react";
import { useCartStore } from "@/lib/stores/cart.store";

interface AddToCartButtonProps {
  productId: string;
  name: string;
  slug: string;
  price: number;
  image: string;
  stock: number;
  quantity: number;
  variant?: string;
  compact?: boolean;
}

export function AddToCartButton({
  productId,
  name,
  slug,
  price,
  image,
  stock,
  quantity,
  variant,
  compact = false,
}: AddToCartButtonProps) {
  const addItem = useCartStore((state) => state.addItem);
  const [added, setAdded] = useState(false);

  function handleAdd() {
    if (stock <= 0) return;
    addItem({
      productId,
      name,
      slug,
      price,
      image,
      variant,
      stock,
      quantity,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }

  return (
    <button
      type="button"
      disabled={stock <= 0}
      onClick={handleAdd}
      className={
        compact
          ? "inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#1A1D1B] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#143A2A] disabled:cursor-not-allowed disabled:opacity-50"
          : "inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#143A2A] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1B4D38] disabled:cursor-not-allowed disabled:opacity-50"
      }
    >
      <svg
        aria-hidden="true"
        className="h-4 w-4 shrink-0"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
        />
      </svg>
      <span>{stock <= 0 ? "Out of stock" : added ? "Added to cart!" : "Add to Cart"}</span>
    </button>
  );
}
