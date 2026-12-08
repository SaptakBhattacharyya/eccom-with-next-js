import Link from "next/link";
import { publicEnv } from "@/lib/env";

/**
 * Shared storefront footer (Server Component).
 */
export function Footer() {
  return (
    <footer className="border-t border-[#E6DFD3] bg-[#F2ECE1]/70">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-[#575A55] sm:flex-row sm:px-6 lg:px-8">
        <p className="font-semibold text-[#1A1D1B]">
          {publicEnv.storeName} &mdash; Curated Tech, Apparel &amp; Studio Essentials
        </p>
        <div className="flex flex-wrap items-center gap-6">
          <Link
            href="/products"
            className="transition-colors hover:text-[#143A2A]"
          >
            Products
          </Link>
          <Link
            href="/categories"
            className="transition-colors hover:text-[#143A2A]"
          >
            Categories
          </Link>
          <Link
            href="/about"
            className="transition-colors hover:text-[#143A2A]"
          >
            About
          </Link>
          <Link
            href="/contact"
            className="transition-colors hover:text-[#143A2A]"
          >
            Contact
          </Link>
          <Link
            href="/terms"
            className="transition-colors hover:text-[#143A2A]"
          >
            Terms
          </Link>
        </div>
      </div>
    </footer>
  );
}
