import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About",
  description: "Learn about Eccom and our modern storefront architecture.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-3">
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
          About Eccom
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Built for speed, durability, and everyday craft.
        </h1>
        <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
          Eccom brings together precision hardware, weather-ready apparel, and
          thoughtful workspace essentials under one unified storefront.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/60">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Curated Quality
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Every SKU is vetted for material longevity, repairability, and
            clean industrial design.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/60">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Transparent Stock
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Live MongoDB-backed catalog inventory and fast fulfillment updates
            straight from your account dashboard.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/60">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Fast Support
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            30-day returns and responsive support whenever you need help with an
            order.
          </p>
        </div>
      </div>

      <Link
        href="/products"
        className="inline-flex rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-600 dark:bg-emerald-500 dark:text-slate-950"
      >
        Explore the Catalog
      </Link>
    </div>
  );
}
