import Link from "next/link";
import { Suspense } from "react";
import { getAdminOrdersPage } from "@/lib/admin-data";
import { requireAdmin } from "@/lib/auth";
import { getStatusBadgeClasses } from "@/lib/order-status";
import { cn, formatPrice } from "@/lib/utils";
import AdminLoading from "../loading";

const ADMIN_STATUS_TABS = [
  { key: "PENDING", label: "Pending" },
  { key: "ALL", label: "All" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "SHIPPED", label: "Shipped" },
  { key: "DELIVERED", label: "Delivered" },
  { key: "CANCELLED", label: "Cancelled" },
  { key: "REJECTED", label: "Rejected" },
  { key: "RETURN_REQUESTED", label: "Return Requested" },
  { key: "RETURNED", label: "Returned" },
  { key: "RETURN_REJECTED", label: "Return Rejected" },
] as const;

interface RawOrdersQuery {
  status?: string;
  search?: string;
  page?: string;
}

async function AdminOrdersContent({
  searchParams,
}: {
  searchParams: Promise<RawOrdersQuery>;
}) {
  const [, raw] = await Promise.all([
    requireAdmin("/admin/orders"),
    searchParams,
  ]);

  const activeStatus = raw.status?.toUpperCase() || "PENDING";
  const search = raw.search?.trim() ?? "";
  const page =
    raw.page && Number.isFinite(Number(raw.page))
      ? Math.max(1, Number(raw.page))
      : 1;

  const result = await getAdminOrdersPage({
    status: activeStatus,
    search: search || undefined,
    page,
    limit: 10,
  });

  function buildUrl(updates: Record<string, string | null>) {
    const next = new URLSearchParams();
    next.set("status", updates.status ?? activeStatus);
    const nextSearch =
      updates.search !== undefined ? updates.search : search || null;
    if (nextSearch) next.set("search", nextSearch);
    if (updates.page) next.set("page", updates.page);
    return `/admin/orders?${next.toString()}`;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Orders ({result.total})
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Defaults to Pending orders. Click any order to inspect details and
            execute allowed state transitions.
          </p>
        </div>

        <form action="/admin/orders" method="get" className="flex gap-2">
          <input type="hidden" name="status" value={activeStatus} />
          <input
            type="search"
            name="search"
            defaultValue={search}
            placeholder="Order # or customer email..."
            aria-label="Search orders by number or email"
            className="rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white placeholder:text-slate-500"
          />
          <button
            type="submit"
            className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
          >
            Search
          </button>
        </form>
      </div>

      <div className="flex flex-wrap gap-2">
        {ADMIN_STATUS_TABS.map((tab) => {
          const active = activeStatus === tab.key;
          return (
            <Link
              key={tab.key}
              href={buildUrl({ status: tab.key, page: null })}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                active
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800",
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {result.orders.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center text-sm text-slate-400">
          No orders matching the selected status or search query.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-4 py-3">Order #</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {result.orders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-800/40">
                  <td className="px-4 py-3 font-mono text-xs text-slate-300">
                    {order.orderNumber}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-white">{order.userName}</p>
                    <p className="text-xs text-slate-400">{order.userEmail}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-400">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-slate-300">
                    {order.items.length}
                  </td>
                  <td className="px-4 py-3 font-bold text-emerald-400">
                    {formatPrice(order.total, order.currency)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                        getStatusBadgeClasses(order.status),
                      )}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="rounded-full border border-slate-700 px-3 py-1 text-xs font-semibold text-indigo-300 hover:bg-slate-800"
                    >
                      Manage
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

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

export default function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<RawOrdersQuery>;
}) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AdminOrdersContent searchParams={searchParams} />
    </Suspense>
  );
}
