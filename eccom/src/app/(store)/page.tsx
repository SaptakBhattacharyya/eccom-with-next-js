import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ProductCard } from "@/components/products/ProductCard";
import {
  getCatalogFiltersMeta,
  getFeaturedProducts,
  getNewArrivals,
} from "@/lib/catalog";

async function HomeContent() {
  const [featuredProducts, newArrivals, meta] = await Promise.all([
    getFeaturedProducts(),
    getNewArrivals(),
    getCatalogFiltersMeta(),
  ]);

  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 lg:px-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0E1F18] via-[#132C21] to-[#1A3D2E] p-8 text-white shadow-xl sm:p-12">
        <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-5">
            <span className="inline-flex items-center rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-300">
              2026 Collection
            </span>
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Curated tech, apparel, and{" "}
              <span className="text-emerald-400">studio essentials.</span>
            </h1>
            <p className="text-base leading-relaxed text-slate-300 sm:text-lg">
              Explore thoughtfully engineered gear backed by real-time inventory,
              verified customer reviews, and Cash on Delivery checkout.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/products"
                className="rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-500"
              >
                Shop All Products &rarr;
              </Link>
              <Link
                href="/categories"
                className="rounded-full border border-white/25 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                Browse Categories
              </Link>
            </div>
          </div>

          <div className="flex items-center justify-center rounded-2xl border border-white/15 bg-white/5 p-8 backdrop-blur-sm">
            <Image
              src="/images/logo.svg"
              alt="Eccom brand emblem"
              width={112}
              height={112}
              priority
              className="h-28 w-28 rounded-2xl"
            />
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 border-t border-white/10 pt-6 text-xs text-slate-300 sm:grid-cols-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
              &#10003;
            </span>
            <div>
              <p className="font-semibold text-white">Fast Delivery</p>
              <p className="text-slate-400">Tracked dispatch nationwide</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
              &#10003;
            </span>
            <div>
              <p className="font-semibold text-white">Cash on Delivery</p>
              <p className="text-slate-400">Pay safely at your doorstep</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
              &#10003;
            </span>
            <div>
              <p className="font-semibold text-white">7-Day Returns</p>
              <p className="text-slate-400">Hassle-free return window</p>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Shop by Category
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Explore nested collections across electronics, apparel, home, and
              accessories.
            </p>
          </div>
          <Link
            href="/categories"
            className="text-sm font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
          >
            All categories &rarr;
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {meta.categories.map((cat) => (
            <div
              key={cat.slug}
              className="rounded-2xl border border-slate-200 bg-white p-5 transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900/60"
            >
              <div className="flex items-center justify-between">
                <Link
                  href={`/categories/${cat.slug}`}
                  className="text-base font-bold capitalize text-slate-900 hover:text-emerald-600 dark:text-white dark:hover:text-emerald-400"
                >
                  {cat.slug}
                </Link>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {cat.count}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {cat.subCategories.map((sub) => (
                  <Link
                    key={sub.slug}
                    href={`/categories/${cat.slug}/${sub.slug}`}
                    className="rounded-md bg-slate-50 px-2.5 py-1 text-xs font-medium capitalize text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 dark:bg-slate-800/70 dark:text-slate-300"
                  >
                    {sub.slug}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Featured Products
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Top-rated gear curated from our catalog.
            </p>
          </div>
          <Link
            href="/products"
            className="text-sm font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
          >
            View all products &rarr;
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section>
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              New Arrivals
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Fresh additions recently added to the Eccom store.
            </p>
          </div>
          <Link
            href="/products?sort=newest"
            className="text-sm font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
          >
            Browse newest &rarr;
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
          <div className="h-72 animate-pulse rounded-3xl bg-slate-100 dark:bg-slate-900" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <div className="h-64 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-900" />
            <div className="h-64 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-900" />
            <div className="h-64 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-900" />
          </div>
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
