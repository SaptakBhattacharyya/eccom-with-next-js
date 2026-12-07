import Link from "next/link";
import { publicEnv } from "@/lib/env";

/**
 * Shared storefront footer (Server Component).
 */
export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50/80 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-slate-600 sm:flex-row sm:px-6 lg:px-8 dark:text-slate-400">
        <p className="font-medium text-slate-800 dark:text-slate-200">
          {publicEnv.storeName} &mdash; Curated Tech, Apparel &amp; Studio Essentials
        </p>
        <div className="flex flex-wrap items-center gap-6">
          <Link
            href="/products"
            className="transition-colors hover:text-slate-900 dark:hover:text-white"
          >
            Products
          </Link>
          <Link
            href="/categories"
            className="transition-colors hover:text-slate-900 dark:hover:text-white"
          >
            Categories
          </Link>
          <Link
            href="/about"
            className="transition-colors hover:text-slate-900 dark:hover:text-white"
          >
            About
          </Link>
          <Link
            href="/contact"
            className="transition-colors hover:text-slate-900 dark:hover:text-white"
          >
            Contact
          </Link>
          <Link
            href="/terms"
            className="transition-colors hover:text-slate-900 dark:hover:text-white"
          >
            Terms
          </Link>
        </div>
      </div>
    </footer>
  );
}
