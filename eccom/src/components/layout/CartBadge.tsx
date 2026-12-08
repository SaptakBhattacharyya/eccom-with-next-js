"use client";

import Link from "next/link";
import { useMounted } from "@/hooks/useMounted";
import { useCartStore } from "@/lib/stores/cart.store";

export function CartBadge() {
  const mounted = useMounted();
  const hasHydrated = useCartStore((state) => state._hasHydrated);
  const items = useCartStore((state) => state.items);
  const count =
    mounted && hasHydrated
      ? items.reduce((sum, item) => sum + item.quantity, 0)
      : 0;

  return (
    <Link
      href="/cart"
      aria-label={`Shopping cart with ${count} items`}
      className="relative inline-flex items-center gap-2 rounded-full border border-[#E6DFD3] bg-white px-3.5 py-2 text-sm font-medium text-[#1A1D1B] transition-colors hover:border-[#143A2A] hover:text-[#143A2A] group-data-[home=true]/nav:border-white/15 group-data-[home=true]/nav:bg-white/5 group-data-[home=true]/nav:text-white group-data-[home=true]/nav:hover:bg-white/15"
    >
      <svg
        aria-hidden="true"
        className="h-4 w-4"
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
      <span className="hidden sm:inline">Cart</span>
      <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#143A2A] px-1.5 text-xs font-bold text-white group-data-[home=true]/nav:bg-emerald-500 group-data-[home=true]/nav:text-slate-950">
        {count}
      </span>
    </Link>
  );
}
