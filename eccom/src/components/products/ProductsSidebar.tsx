"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { cn, formatPrice } from "@/lib/utils";
import type { CatalogFiltersMeta } from "@/types";

interface ProductsSidebarProps {
  meta: CatalogFiltersMeta;
}

const PRICE_PRESETS = [
  { label: "Under $150", min: "", max: "150" },
  { label: "$150 – $500", min: "150", max: "500" },
  { label: "$500 – $1,200", min: "500", max: "1200" },
  { label: "Over $1,200", min: "1200", max: "" },
] as const;

export function ProductsSidebar({ meta }: ProductsSidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeCategory = searchParams.get("category") ?? "";
  const activeSubCategory = searchParams.get("subCategory") ?? "";
  const activeBrand = searchParams.get("brand") ?? "";
  const activeMinPrice = searchParams.get("minPrice") ?? "";
  const activeMaxPrice = searchParams.get("maxPrice") ?? "";

  function buildProductsUrl(updates: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    next.delete("page");
    for (const [key, value] of Object.entries(updates)) {
      if (!value) {
        next.delete(key);
      } else {
        next.set(key, value);
      }
    }
    const qs = next.toString();
    return qs ? `/products?${qs}` : "/products";
  }

  function applyFilters(updates: Record<string, string | null>) {
    router.push(buildProductsUrl(updates));
  }

  const sidebarBody = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
          Catalog Filters
        </h2>
        {(activeCategory ||
          activeSubCategory ||
          activeBrand ||
          activeMinPrice ||
          activeMaxPrice ||
          pathname !== "/products") && (
          <Link
            href="/products"
            className="text-xs font-medium text-emerald-600 hover:underline dark:text-emerald-400"
          >
            Reset all
          </Link>
        )}
      </div>

      <div>
        <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Categories &amp; Subcategories
        </h3>
        <ul className="space-y-2">
          <li>
            <Link
              href="/products"
              className={cn(
                "flex items-center justify-between rounded-lg px-2.5 py-1.5 text-sm transition-colors",
                pathname === "/products" && !activeCategory
                  ? "bg-emerald-50 font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                  : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
              )}
            >
              <span>All Products</span>
            </Link>
          </li>
          {meta.categories.map((cat) => {
            const catSelected = activeCategory === cat.slug && !activeSubCategory;
            return (
              <li key={cat.slug} className="space-y-1">
                <Link
                  href={buildProductsUrl({
                    category: cat.slug,
                    subCategory: null,
                  })}
                  className={cn(
                    "flex items-center justify-between rounded-lg px-2.5 py-1.5 text-sm capitalize transition-colors",
                    catSelected
                      ? "bg-emerald-50 font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                      : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
                  )}
                >
                  <span>{cat.slug}</span>
                  <span className="text-xs text-slate-400">{cat.count}</span>
                </Link>
                {cat.subCategories.length > 0 && (
                  <ul className="ml-3 space-y-0.5 border-l border-slate-200 pl-2.5 dark:border-slate-800">
                    {cat.subCategories.map((sub) => {
                      const subSelected =
                        activeCategory === cat.slug &&
                        activeSubCategory === sub.slug;
                      return (
                        <li key={sub.slug}>
                          <Link
                            href={buildProductsUrl({
                              category: cat.slug,
                              subCategory: sub.slug,
                            })}
                            className={cn(
                              "flex items-center justify-between rounded-md px-2 py-1 text-xs capitalize transition-colors",
                              subSelected
                                ? "bg-emerald-50 font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                                : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800",
                            )}
                          >
                            <span>{sub.slug}</span>
                            <span className="text-[11px] text-slate-400">
                              {sub.count}
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <div>
        <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Brands
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {meta.brands.map((brand) => {
            const selected = activeBrand.toLowerCase() === brand.toLowerCase();
            return (
              <button
                key={brand}
                type="button"
                onClick={() =>
                  applyFilters({ brand: selected ? null : brand })
                }
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  selected
                    ? "border-emerald-600 bg-emerald-600 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300",
                )}
              >
                {brand}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Price Range ({formatPrice(meta.minPrice)} &ndash;{" "}
          {formatPrice(meta.maxPrice)})
        </h3>
        <div className="space-y-1.5">
          {PRICE_PRESETS.map((preset) => {
            const isSelected =
              activeMinPrice === preset.min && activeMaxPrice === preset.max;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() =>
                  applyFilters({
                    minPrice: isSelected ? null : preset.min || null,
                    maxPrice: isSelected ? null : preset.max || null,
                  })
                }
                className={cn(
                  "flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition-colors",
                  isSelected
                    ? "bg-emerald-50 font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
                )}
              >
                <span>{preset.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <aside className="w-full shrink-0 lg:w-64">
      <button
        type="button"
        onClick={() => setMobileOpen((prev) => !prev)}
        className="mb-4 flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 lg:hidden dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
      >
        <span>Filter Catalog</span>
        <span>{mobileOpen ? "Hide" : "Show"}</span>
      </button>

      <div
        className={cn(
          "rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/50",
          mobileOpen ? "block" : "hidden lg:block",
        )}
      >
        {sidebarBody}
      </div>
    </aside>
  );
}
