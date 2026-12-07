"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import type { PaginatedProductsResult, ProductSortOption } from "@/types";
import { ProductCard } from "./ProductCard";

interface ProductsCatalogClientProps {
  serverResult: PaginatedProductsResult;
  initialSearch: string;
  initialSort: ProductSortOption;
}

/**
 * Client-side search, sort, and instant filter interaction layered cleanly on top of ISR server data.
 */
export function ProductsCatalogClient({
  serverResult,
  initialSearch,
  initialSort,
}: ProductsCatalogClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchInput, setSearchInput] = useState(initialSearch);
  const [quickFilter, setQuickFilter] = useState("");
  const [sort, setSort] = useState<ProductSortOption>(initialSort);

  function updateQuery(updates: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    next.delete("page");
    for (const [key, val] of Object.entries(updates)) {
      if (!val) {
        next.delete(key);
      } else {
        next.set(key, val);
      }
    }
    const qs = next.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    updateQuery({ search: searchInput.trim() || null, sort });
  }

  function buildPageHref(targetPage: number): string {
    const next = new URLSearchParams(searchParams.toString());
    next.set("page", String(targetPage));
    return `/products?${next.toString()}`;
  }

  const visibleProducts = useMemo(() => {
    const needle = quickFilter.trim().toLowerCase();
    if (!needle) {
      return serverResult.products;
    }
    return serverResult.products.filter((item) =>
      `${item.name} ${item.brand} ${item.category} ${item.subCategory}`
        .toLowerCase()
        .includes(needle),
    );
  }, [quickFilter, serverResult.products]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900/60">
        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-1 items-center gap-2"
        >
          <input
            type="search"
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              setQuickFilter(e.target.value);
            }}
            placeholder="Search products, brands, or categories..."
            aria-label="Search products"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
          <button
            type="submit"
            className="shrink-0 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-600 dark:bg-emerald-500 dark:text-slate-950"
          >
            Search
          </button>
        </form>

        <div className="flex items-center gap-2">
          <label
            htmlFor="catalog-sort"
            className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
          >
            Sort
          </label>
          <select
            id="catalog-sort"
            value={sort}
            onChange={(e) => {
              const nextSort = e.target.value as ProductSortOption;
              setSort(nextSort);
              updateQuery({
                search: searchInput.trim() || null,
                sort: nextSort === "featured" ? null : nextSort,
              });
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
            <option value="newest">Newest</option>
          </select>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>
          Showing {visibleProducts.length} of {serverResult.total} products
          (Page {serverResult.page} of {serverResult.totalPages})
        </span>
      </div>

      {visibleProducts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-12 text-center dark:border-slate-700 dark:bg-slate-900/40">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            No matching products found
          </h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Try adjusting your search query or clearing active category/price
            filters.
          </p>
          <Link
            href="/products"
            className="mt-5 inline-flex rounded-full bg-slate-900 px-5 py-2 text-xs font-semibold text-white dark:bg-emerald-500 dark:text-slate-950"
          >
            Reset filters
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {visibleProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {serverResult.totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="flex items-center justify-center gap-2 pt-4"
        >
          {serverResult.page > 1 && (
            <Link
              href={buildPageHref(serverResult.page - 1)}
              className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Previous
            </Link>
          )}
          {Array.from({ length: serverResult.totalPages }).map((_, idx) => {
            const pageNum = idx + 1;
            const current = pageNum === serverResult.page;
            return (
              <Link
                key={pageNum}
                href={buildPageHref(pageNum)}
                className={
                  current
                    ? "rounded-full bg-slate-900 px-3.5 py-2 text-xs font-bold text-white dark:bg-emerald-500 dark:text-slate-950"
                    : "rounded-full border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                }
              >
                {pageNum}
              </Link>
            );
          })}
          {serverResult.page < serverResult.totalPages && (
            <Link
              href={buildPageHref(serverResult.page + 1)}
              className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Next
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
