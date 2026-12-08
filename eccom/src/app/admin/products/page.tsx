import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { AdminProductRowActions } from "@/components/admin/AdminProductRowActions";
import { getAdminProductsPage } from "@/lib/admin-data";
import { requireAdmin } from "@/lib/auth";
import { getCatalogFiltersMeta } from "@/lib/catalog";
import { formatPrice } from "@/lib/utils";
import AdminLoading from "../loading";

interface RawProductsQuery {
  search?: string;
  category?: string;
  page?: string;
}

async function AdminProductsContent({
  searchParams,
}: {
  searchParams: Promise<RawProductsQuery>;
}) {
  const [, raw, meta] = await Promise.all([
    requireAdmin("/admin/products"),
    searchParams,
    getCatalogFiltersMeta(),
  ]);

  const search = raw.search?.trim() ?? "";
  const category = raw.category?.trim().toLowerCase() || undefined;
  const page =
    raw.page && Number.isFinite(Number(raw.page))
      ? Math.max(1, Number(raw.page))
      : 1;

  const result = await getAdminProductsPage({
    search: search || undefined,
    category,
    page,
    limit: 10,
  });

  function buildUrl(updates: Record<string, string | null>) {
    const next = new URLSearchParams();
    const s = updates.search !== undefined ? updates.search : search || null;
    const c =
      updates.category !== undefined ? updates.category : category || null;
    if (s) next.set("search", s);
    if (c) next.set("category", c);
    if (updates.page) next.set("page", updates.page);
    const qs = next.toString();
    return qs ? `/admin/products?${qs}` : "/admin/products";
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Products ({result.total})
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage catalog items, stock, images, and variants. Storefront caches
            revalidate automatically.
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="rounded-full bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-indigo-500"
        >
          + Add Product
        </Link>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-4">
        <form action="/admin/products" method="get" className="flex flex-wrap gap-2">
          <input
            type="search"
            name="search"
            defaultValue={search}
            placeholder="Search name, SKU, or brand..."
            aria-label="Search admin products"
            className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white placeholder:text-slate-500"
          />
          <select
            name="category"
            defaultValue={category ?? ""}
            aria-label="Filter by category"
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          >
            <option value="">All categories</option>
            {meta.categories.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.slug}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
          >
            Filter
          </button>
          {(search || category) && (
            <Link
              href="/admin/products"
              className="rounded-xl border border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
            >
              Reset
            </Link>
          )}
        </form>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Rating</th>
              <th className="px-4 py-3">Active</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {result.products.map((product) => (
              <tr key={product.id} className="hover:bg-slate-800/40">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Image
                      src={product.image}
                      alt={product.name}
                      width={40}
                      height={40}
                      className="h-10 w-10 rounded-lg bg-slate-950 object-contain p-1"
                    />
                    <div>
                      <p className="font-medium text-white">{product.name}</p>
                      <p className="font-mono text-xs text-slate-400">
                        {product.sku}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 capitalize text-slate-300">
                  {product.category} / {product.subCategory}
                </td>
                <td className="px-4 py-3 text-emerald-400">
                  {formatPrice(product.price, product.currency)}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={
                      product.stock <= 5
                        ? "font-bold text-rose-400"
                        : "text-slate-300"
                    }
                  >
                    {product.stock}
                  </span>
                </td>
                <td className="px-4 py-3 text-amber-400">
                  &#9733; {product.rating.toFixed(1)} ({product.numReviews})
                </td>
                <td className="px-4 py-3">
                  <span
                    className={
                      product.isActive
                        ? "rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-300"
                        : "rounded-full bg-rose-500/20 px-2.5 py-0.5 text-xs font-semibold text-rose-300"
                    }
                  >
                    {product.isActive ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <AdminProductRowActions
                    productId={product.id}
                    productName={product.name}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {result.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: result.totalPages }).map((_, idx) => {
            const p = idx + 1;
            return (
              <Link
                key={p}
                href={buildUrl({ page: String(p) })}
                className={
                  p === result.page
                    ? "rounded-full bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white"
                    : "rounded-full border border-slate-700 px-3.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
                }
              >
                {p}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<RawProductsQuery>;
}) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AdminProductsContent searchParams={searchParams} />
    </Suspense>
  );
}
