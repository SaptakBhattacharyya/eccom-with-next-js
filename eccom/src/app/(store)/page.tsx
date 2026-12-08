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

  const catImgMap: Record<string, string> = {
    accessories: "/images/products/peakgear-transit-backpack-24l.jpg",
    apparel: "/images/products/all-weather-tech-shell-jacket.jpg",
    electronics: "/images/products/studio-anc-wireless-headphones.jpg",
    home: "/images/products/halo-minimalist-desk-lamp.jpg",
  };
  const catTaglines: Record<string, string> = {
    accessories: "Carry more",
    apparel: "Dress better",
    electronics: "Explore gear",
    home: "Upgrade home",
  };

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0B1712] via-[#10241C] to-[#173528] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-1/4 h-96 w-96 rounded-full bg-emerald-500/15 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 pt-6 pb-4 sm:px-6 lg:px-8 lg:pt-8">
          <div className="grid items-center gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="space-y-4 lg:col-span-6">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-white/5 px-3.5 py-1 text-xs font-medium text-emerald-300">
                <span aria-hidden="true">&#9733;</span> Modern Store
              </span>
              <h1 className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
                Curated tech, apparel, and studio{" "}
                <span className="text-emerald-400">essentials.</span>
              </h1>
              <p className="max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                Explore thoughtfully engineered gear backed by real-time
                inventory, verified customer reviews, and Cash on Delivery
                checkout.
              </p>
              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  href="/products"
                  className="rounded-full bg-[#1C7C4E] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-600"
                >
                  Shop All Products &rarr;
                </Link>
                <Link
                  href="/categories"
                  className="rounded-full border border-white/25 bg-white/5 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                >
                  Browse Categories
                </Link>
              </div>
            </div>

            <div className="relative flex justify-center lg:col-span-6 lg:justify-end">
              <div className="relative w-full max-w-md">
                <Image
                  src="/images/products/hero-headphones.jpg"
                  alt="Studio ANC Wireless Headphones on slate pedestal"
                  width={680}
                  height={480}
                  priority
                  className="h-60 w-full rounded-2xl object-cover shadow-2xl sm:h-72 [mask-image:radial-gradient(ellipse_at_center,black_62%,transparent_100%)]"
                />
                <div className="absolute top-4 right-4 rounded-xl border border-white/15 bg-[#0B1712]/80 px-3 py-1.5 backdrop-blur-md">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Premium Quality
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-300">
                    Verified Studio Stock
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 border-t border-white/10 pt-4 text-xs text-slate-300 sm:grid-cols-3">
            <div className="flex items-center justify-center gap-3 sm:justify-start">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-emerald-300">
                &#10003;
              </span>
              <div>
                <p className="font-semibold text-white">Fast Delivery</p>
                <p className="text-slate-400">Tracked dispatch nationwide</p>
              </div>
            </div>
            <div className="flex items-center justify-center gap-3">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-emerald-300">
                &#10003;
              </span>
              <div>
                <p className="font-semibold text-white">Secure Payments</p>
                <p className="text-slate-400">Cash on Delivery protected</p>
              </div>
            </div>
            <div className="flex items-center justify-center gap-3 sm:justify-end">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-emerald-300">
                &#10003;
              </span>
              <div>
                <p className="font-semibold text-white">7-Day Support</p>
                <p className="text-slate-400">Easy verified returns</p>
              </div>
            </div>
          </div>
        </div>

        <svg
          aria-hidden="true"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="block h-16 w-full fill-[#FAF7F2] sm:h-24"
        >
          <path d="M0,12 C320,96 680,14 1080,84 C1260,115 1380,98 1440,68 L1440,120 L0,120 Z" />
        </svg>
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-4 pt-2 pb-16 sm:px-6 lg:px-8">
        <section>
          <div className="mb-6 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-[#1A1D1B]">
                Shop by Category
              </h2>
              <p className="mt-1 text-sm text-[#646862]">
                Discover curated essentials across multiple categories.
              </p>
            </div>
            <Link
              href="/categories"
              className="text-sm font-semibold text-[#143A2A] hover:underline"
            >
              View all categories &rarr;
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {meta.categories.map((cat) => {
              const catImg =
                catImgMap[cat.slug] ??
                "/images/products/keycraft-low-profile-keyboard.jpg";
              const catTag = catTaglines[cat.slug] ?? "Browse all";
              return (
                <Link
                  key={cat.slug}
                  href={`/categories/${cat.slug}`}
                  className="group flex flex-col justify-between rounded-2xl border border-[#E6DFD3] bg-[#EFEAE0]/80 p-4 transition-all hover:-translate-y-0.5 hover:bg-white hover:shadow-md"
                >
                  <div className="mb-3.5 overflow-hidden rounded-xl bg-white">
                    <Image
                      src={catImg}
                      alt={cat.slug}
                      width={320}
                      height={200}
                      className="h-36 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex items-end justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold capitalize text-[#1A1D1B] group-hover:text-[#143A2A]">
                        {cat.slug}
                      </h3>
                      <p className="mt-0.5 text-xs font-medium text-[#646862]">
                        {catTag} &rarr;
                      </p>
                    </div>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-[#575A55]">
                      {cat.count}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        <section>
          <div className="mb-6 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-[#1A1D1B]">
                Featured Products
              </h2>
              <p className="mt-1 text-sm text-[#646862]">
                Top-rated gear curated from our catalog.
              </p>
            </div>
            <Link
              href="/products"
              className="text-sm font-semibold text-[#143A2A] hover:underline"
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
              <h2 className="text-2xl font-bold tracking-tight text-[#1A1D1B]">
                New Arrivals
              </h2>
              <p className="mt-1 text-sm text-[#646862]">
                Fresh additions recently added to the Eccom store.
              </p>
            </div>
            <Link
              href="/products?sort=newest"
              className="text-sm font-semibold text-[#143A2A] hover:underline"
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
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-10">
          <div className="h-[460px] animate-pulse bg-[#0E1F18]" />
          <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="h-56 animate-pulse rounded-2xl bg-[#EFEAE0]" />
            <div className="h-56 animate-pulse rounded-2xl bg-[#EFEAE0]" />
            <div className="h-56 animate-pulse rounded-2xl bg-[#EFEAE0]" />
            <div className="h-56 animate-pulse rounded-2xl bg-[#EFEAE0]" />
          </div>
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
