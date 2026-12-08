import Link from "next/link";
import { Suspense } from "react";
import { getUserOrders } from "@/lib/account-data";
import { requireSession } from "@/lib/auth";
import { getStatusBadgeClasses } from "@/lib/order-status";
import { cn, formatPrice } from "@/lib/utils";
import AccountLoading from "../loading";

const ORDER_FILTERS = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled" },
  { key: "returns", label: "Returns" },
] as const;

async function OrdersContent({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const [session, query] = await Promise.all([
    requireSession("/orders"),
    searchParams,
  ]);
  const activeFilter = query.status?.toLowerCase() || "all";
  const orders = await getUserOrders(session.id, activeFilter);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          My Orders
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Order history and live fulfillment status for {session.email}.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {ORDER_FILTERS.map((tab) => {
          const isCurrent = activeFilter === tab.key;
          return (
            <Link
              key={tab.key}
              href={tab.key === "all" ? "/orders" : `/orders?status=${tab.key}`}
              className={cn(
                "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors",
                isCurrent
                  ? "bg-slate-900 text-white dark:bg-emerald-500 dark:text-slate-950"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300",
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-10 text-center dark:border-slate-700 dark:bg-slate-900/40">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            No orders found in this view.
          </p>
          <Link
            href="/products"
            className="mt-4 inline-flex rounded-full bg-slate-900 px-5 py-2 text-xs font-semibold text-white dark:bg-emerald-500 dark:text-slate-950"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900/60"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {order.orderNumber}
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase",
                      getStatusBadgeClasses(order.status),
                    )}
                  >
                    {order.status}
                  </span>
                  <span className="text-xs text-slate-500">
                    {order.paymentMethod}
                  </span>
                </div>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  {order.items.length}{" "}
                  {order.items.length === 1 ? "item" : "items"} &bull;{" "}
                  {new Date(order.createdAt).toLocaleDateString()}
                </p>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-base font-bold text-slate-900 dark:text-white">
                  {formatPrice(order.total, order.currency)}
                </span>
                <Link
                  href={`/orders/${order.id}`}
                  className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  View Order
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  return (
    <Suspense fallback={<AccountLoading />}>
      <OrdersContent searchParams={searchParams} />
    </Suspense>
  );
}
