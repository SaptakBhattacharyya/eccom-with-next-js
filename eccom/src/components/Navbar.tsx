import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { publicEnv } from "@/lib/env";
import { CartBadge } from "./layout/CartBadge";
import { NavbarAuthSlot } from "./layout/NavbarAuthSlot";
import { NavbarNavClient } from "./layout/NavbarNavClient";

/**
 * Server Component storefront navigation bar.
 * Interactive pieces (active links/mobile menu, cart badge, user dropdown) are isolated in small Client Components.
 */
export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-[#E6DFD3] bg-[#FAF7F2]/95 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/90">
      <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
        >
          <Image
            src="/images/logo.svg"
            alt={`${publicEnv.storeName} store logo`}
            width={36}
            height={36}
            priority
            className="h-9 w-9 shrink-0 rounded-lg shadow-sm"
          />
          <div className="flex flex-col">
            <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50">
              {publicEnv.storeName}
            </span>
            <span className="text-[11px] font-medium uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Modern Commerce
            </span>
          </div>
        </Link>

        <Suspense fallback={<div className="hidden h-9 w-72 md:block" />}>
          <NavbarNavClient />
        </Suspense>

        <div className="flex items-center gap-2.5">
          <Link
            href="/products"
            aria-label="Search catalog"
            className="hidden h-9 w-9 items-center justify-center rounded-full border border-[#E6DFD3] bg-white text-[#1A1D1B] transition-colors hover:border-[#143A2A] hover:text-[#143A2A] sm:inline-flex"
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
                d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 105.1 5.1a7.5 7.5 0 0011.55 11.55z"
              />
            </svg>
          </Link>
          <CartBadge />
          <Suspense
            fallback={
              <div className="h-9 w-20 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
            }
          >
            <NavbarAuthSlot />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
