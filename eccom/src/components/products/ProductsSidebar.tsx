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
        <h2 className="text-base font-bold text-[#1A1D1B]">Filters</h2>
        {(activeCategory ||
          activeSubCategory ||
          activeBrand ||
          activeMinPrice ||
          activeMaxPrice ||
          pathname !== "/products") && (
          <Link
            href="/products"
            className="text-xs font-medium text-[#143A2A] hover:underline"
          >
            Clear all
          </Link>
        )}
      </div>

      <div>
        <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#767A73]">
          Categories
        </h3>
        <ul className="space-y-1.5">
          <li>
            <Link
              href="/products"
              className={cn(
                "flex items-center justify-between rounded-lg px-2.5 py-1.5 text-sm transition-colors",
                pathname === "/products" && !activeCategory
                  ? "bg-[#E3EFE7] font-semibold text-[#143A2A]"
                  : "text-[#575A55] hover:bg-[#EFEAE0]",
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
                      ? "bg-[#E3EFE7] font-semibold text-[#143A2A]"
                      : "text-[#575A55] hover:bg-[#EFEAE0]",
                  )}
                >
                  <span>{cat.slug}</span>
                  <span className="text-xs text-[#767A73]">{cat.count}</span>
                </Link>
                {cat.subCategories.length > 0 && (
                  <ul className="ml-3 space-y-0.5 border-l border-[#E6DFD3] pl-2.5">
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
                                ? "bg-[#E3EFE7] font-semibold text-[#143A2A]"
                                : "text-[#646862] hover:bg-[#EFEAE0]",
                            )}
                          >
                            <span>{sub.slug}</span>
                            <span className="text-[11px] text-[#767A73]">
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

      <div className="border-t border-[#E6DFD3] pt-5">
        <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#767A73]">
          Brand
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
                    ? "border-[#143A2A] bg-[#143A2A] text-white"
                    : "border-[#E6DFD3] bg-[#FAF7F2] text-[#575A55] hover:border-[#143A2A]",
                )}
              >
                {brand}
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-[#E6DFD3] pt-5">
        <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#767A73]">
          Price Range ({formatPrice(meta.minPrice)} &ndash;{" "}
          {formatPrice(meta.maxPrice)})
        </h3>
        <div className="space-y-1">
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
                  "flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition-colors",
                  isSelected
                    ? "bg-[#E3EFE7] font-semibold text-[#143A2A]"
                    : "text-[#575A55] hover:bg-[#EFEAE0]",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-3 w-3 rounded-full border",
                    isSelected
                      ? "border-[#143A2A] bg-[#143A2A]"
                      : "border-[#C7BEB0] bg-white",
                  )}
                />
                <span>{preset.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <aside className="w-full shrink-0 lg:w-56">
      <button
        type="button"
        onClick={() => setMobileOpen((prev) => !prev)}
        className="mb-4 flex w-full items-center justify-between rounded-xl border border-[#E6DFD3] bg-white px-4 py-2.5 text-sm font-semibold text-[#1A1D1B] lg:hidden"
      >
        <span>Filter Catalog</span>
        <span>{mobileOpen ? "Hide" : "Show"}</span>
      </button>

      <div
        className={cn(
          "rounded-2xl border border-[#E6DFD3] bg-white p-5",
          mobileOpen ? "block" : "hidden lg:block",
        )}
      >
        {sidebarBody}
      </div>
    </aside>
  );
}
