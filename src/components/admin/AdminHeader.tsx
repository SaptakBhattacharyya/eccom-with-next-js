"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { setCartSyncPaused } from "@/components/auth/StoreSyncController";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import type { SessionUser } from "@/types";

interface AdminHeaderProps {
  admin: SessionUser;
}

export function AdminHeader({ admin }: AdminHeaderProps) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    setCartSyncPaused(true);
    try {
      await signOut({ redirect: false });
      useCartStore.getState().resetCartSession();
      useWishlistStore.getState().clear();
      router.push("/login");
      router.refresh();
    } finally {
      setCartSyncPaused(false);
      setSigningOut(false);
    }
  }

  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-800 bg-slate-900/95 px-6 text-slate-100">
      <div className="flex items-center gap-3">
        <span className="rounded-md bg-indigo-500/20 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-300">
          Admin Console
        </span>
        <span className="hidden text-sm text-slate-400 sm:inline">
          Operations &amp; Catalog Control
        </span>
      </div>

      <div className="flex items-center gap-4">
        <Link
          href="/"
          className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800"
        >
          View Storefront
        </Link>
        <div className="hidden text-right sm:block">
          <p className="text-xs font-semibold text-white">{admin.name}</p>
          <p className="text-[11px] text-slate-400">{admin.email}</p>
        </div>
        <button
          type="button"
          disabled={signingOut}
          onClick={handleSignOut}
          className="rounded-lg bg-rose-600/20 px-3 py-1.5 text-xs font-semibold text-rose-300 transition-colors hover:bg-rose-600/30 disabled:opacity-50"
        >
          {signingOut ? "Signing out..." : "Sign out"}
        </button>
      </div>
    </header>
  );
}
