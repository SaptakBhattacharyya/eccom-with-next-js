"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useMounted } from "@/hooks/useMounted";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { cn } from "@/lib/utils";

interface WishlistToggleButtonProps {
  productId: string;
  compact?: boolean;
}

export function WishlistToggleButton({
  productId,
  compact = false,
}: WishlistToggleButtonProps) {
  const router = useRouter();
  const mounted = useMounted();
  const { status } = useSession();
  const hasHydrated = useWishlistStore((state) => state._hasHydrated);
  const productIds = useWishlistStore((state) => state.productIds);
  const toggleLocal = useWishlistStore((state) => state.toggle);
  const setItems = useWishlistStore((state) => state.setItems);

  const [pending, setPending] = useState(false);

  const wishlisted = mounted && hasHydrated && productIds.includes(productId);

  async function handleToggle() {
    setPending(true);
    const nextWishlisted = toggleLocal(productId);

    if (status === "authenticated") {
      try {
        const res = await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId }),
        });

        if (res.ok) {
          const data = (await res.json()) as { wishlist?: string[] };
          if (data.wishlist) {
            setItems(data.wishlist);
          }
          router.refresh();
        } else if (nextWishlisted) {
          useWishlistStore.getState().remove(productId);
        }
      } catch {
        // Keep local optimistic toggle if network hiccups
      }
    }
    setPending(false);
  }

  return (
    <button
      type="button"
      disabled={pending}
      onClick={handleToggle}
      aria-pressed={wishlisted}
      aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-full border font-semibold transition-colors disabled:opacity-50",
        compact ? "h-8 w-8 text-sm" : "px-4 py-3 text-sm",
        wishlisted
          ? "border-rose-300 bg-rose-50 text-rose-600 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300"
          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800",
      )}
    >
      <span aria-hidden="true">{wishlisted ? "\u2665" : "\u2661"}</span>
      {!compact && <span>{wishlisted ? "Saved" : "Wishlist"}</span>}
    </button>
  );
}
