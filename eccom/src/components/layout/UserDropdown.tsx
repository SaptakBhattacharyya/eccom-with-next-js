"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { setCartSyncPaused } from "@/components/auth/StoreSyncController";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import type { SessionUser } from "@/types";

interface UserDropdownProps {
  user: SessionUser | null;
}

export function UserDropdown({ user }: UserDropdownProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    setCartSyncPaused(true);
    try {
      await signOut({ redirect: false });
      useCartStore.getState().resetCartSession();
      useWishlistStore.getState().clear();
      setOpen(false);
      router.push("/");
      router.refresh();
    } finally {
      setCartSyncPaused(false);
      setLoggingOut(false);
    }
  }

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/login"
          className="rounded-full bg-[#141917] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#143A2A] group-data-[home=true]/nav:bg-white/10 group-data-[home=true]/nav:hover:bg-emerald-600"
        >
          Login
        </Link>
        <Link
          href="/register"
          className="hidden rounded-full border border-[#E6DFD3] bg-white px-4 py-2 text-sm font-medium text-[#1A1D1B] transition-colors hover:border-[#143A2A] group-data-[home=true]/nav:border-white/20 group-data-[home=true]/nav:bg-transparent group-data-[home=true]/nav:text-white sm:inline-flex"
        >
          Register
        </Link>
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="inline-flex items-center gap-2 rounded-full border border-[#E6DFD3] bg-white px-3 py-1.5 text-sm font-medium text-[#1A1D1B] transition-colors hover:bg-[#EFEAE0] group-data-[home=true]/nav:border-white/20 group-data-[home=true]/nav:bg-white/10 group-data-[home=true]/nav:text-white"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white uppercase">
          {user.name.slice(0, 1)}
        </span>
        <span className="hidden max-w-28 truncate sm:inline">{user.name}</span>
        <svg
          aria-hidden="true"
          className="h-4 w-4 text-slate-500"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-100 px-3 py-2 dark:border-slate-800">
            <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
              {user.name}
            </p>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
              {user.email}
            </p>
          </div>
          <div className="py-1">
            <Link
              href="/account"
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Account Overview
            </Link>
            <Link
              href="/orders"
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              My Orders
            </Link>
            <Link
              href="/wishlist"
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Wishlist
            </Link>
            <Link
              href="/profile"
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Profile
            </Link>
            {user.role === "ADMIN" && (
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-semibold text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/50"
              >
                Admin Panel
              </Link>
            )}
          </div>
          <div className="border-t border-slate-100 pt-1 dark:border-slate-800">
            <button
              type="button"
              disabled={loggingOut}
              onClick={handleLogout}
              className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
            >
              {loggingOut ? "Logging out..." : "Logout"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
