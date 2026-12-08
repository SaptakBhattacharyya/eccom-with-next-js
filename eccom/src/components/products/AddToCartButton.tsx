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
      className="inline-flex flex-1 items-center justify-center rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
    >
      {stock <= 0 ? "Out of stock" : added ? "Added to cart!" : "Add to Cart"}
    </button>
  );
}
