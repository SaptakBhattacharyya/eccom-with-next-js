import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { getAdminMetrics, getAdminOrders } from "@/lib/admin-data";
import { requireAdmin } from "@/lib/auth";
import { getStatusBadgeClasses } from "@/lib/order-status";
import { cn, formatPrice } from "@/lib/utils";

async function AdminDashboardMetricsContent() {
  const metrics = await getAdminMetrics();

  const orderCards = [
    { label: "Total Orders", value: metrics.totalOrders, accent: "text-white" },
    {
      label: "Pending Orders",
      value: metrics.pendingOrders,
      accent: "text-amber-400",
    },
    {
      label: "Confirmed / Shipped",
      value: metrics.inProgressOrders,
      accent: "text-sky-400",
    },
    {
      label: "Delivered Orders",
      value: metrics.deliveredOrders,
      accent: "text-emerald-400",
    },
    {
      label: "Cancelled / Rejected",
      value: metrics.cancelledOrRejectedOrders,
      accent: "text-rose-400",
    },
    {
      label: "Return Requests",
      value: metrics.returnRequestedOrders,
      accent: "text-orange-400",
    },
  ];

  const revenueCards = [
    {
      label: "Today's Revenue",
      value: formatPrice(metrics.todayRevenue),
      accent: "text-emerald-400",
    },
    {
      label: "Yesterday's Revenue",
      value: formatPrice(metrics.yesterdayRevenue),
      accent: "text-sky-400",
    },
    {
      label: "This Week's Revenue",
      value: formatPrice(metrics.thisWeekRevenue),
      accent: "text-indigo-400",
    },
    {
      label: "Last Week's Revenue",
      value: formatPrice(metrics.lastWeekRevenue),
      accent: "text-purple-400",
    },
    {
      label: "This Month Revenue",
      value: formatPrice(metrics.thisMonthRevenue),
      accent: "text-teal-400",
    },
    {
      label: "Total Net Revenue",
      value: formatPrice(metrics.totalRevenue),
      accent: "text-emerald-300",
    },
  ];

  const maxDaily = Math.max(
    1,
    ...metrics.dailyRevenue.map((d) => Math.abs(d.amount)),
  );

  return (
    <div className="space-y-8">
      <div>
        <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
          Order Statistics
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {orderCards.map((card) => (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-800 bg-slate-900 p-4"
            >
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {card.label}
              </p>
              <p className={`mt-2 text-2xl font-bold ${card.accent}`}>
                {card.value}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
          Revenue Ledger (COD Sales &minus; Refunds)
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {revenueCards.map((card) => (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-800 bg-slate-900 p-4"
            >
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {card.label}
              </p>
              <p className={`mt-2 text-xl font-bold ${card.accent}`}>
                {card.value}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 lg:col-span-2">
          <h2 className="text-sm font-bold text-white">
            7-Day Revenue Trend
          </h2>
          <div className="mt-5 grid grid-cols-7 items-end gap-3 h-36">
            {metrics.dailyRevenue.map((day) => {
              const pct = Math.max(
                6,
                Math.round((Math.max(0, day.amount) / maxDaily) * 100),
              );
              return (
                <div
                  key={day.date}
                  className="flex h-full flex-col items-center justify-end gap-1.5"
                >
                  <span className="text-[10px] font-semibold text-emerald-400">
                    {day.amount !== 0 ? formatPrice(day.amount) : "$0"}
                  </span>
                  <div
                    style={{ height: `${pct}%` }}
                    className="w-full max-w-9 rounded-t-md bg-indigo-500/80"
                  />
                  <span className="text-[10px] text-slate-400">
                    {day.date.slice(5)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-sm font-bold text-white">Catalog &amp; Users</h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
              <p className="text-[11px] text-slate-400">Active Products</p>
              <p className="mt-1 text-xl font-bold text-white">
                {metrics.totalProducts}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
              <p className="text-[11px] text-slate-400">Customers</p>
              <p className="mt-1 text-xl font-bold text-white">
                {metrics.totalCustomers}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
              <p className="text-[11px] text-slate-400">Gross Sales</p>
              <p className="mt-1 text-base font-bold text-emerald-400">
                {formatPrice(metrics.grossSales)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
              <p className="text-[11px] text-slate-400">Refunds</p>
              <p className="mt-1 text-base font-bold text-rose-400">
                {formatPrice(metrics.totalRefunds)}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">
              Low-Stock Products (Stock &le; 5)
            </h2>
            <Link
              href="/admin/products"
              className="text-xs font-semibold text-indigo-400 hover:underline"
            >
              Manage catalog &rarr;
            </Link>
          </div>
          {metrics.lowStockProducts.length === 0 ? (
            <p className="text-sm text-slate-400">
              All active products have healthy stock levels.
            </p>
          ) : (
            <div className="space-y-2.5">
              {metrics.lowStockProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-2.5 text-sm"
                >
                  <div className="flex items-center gap-3">
                    <Image
                      src={product.image}
                      alt={product.name}
                      width={36}
                      height={36}
                      className="h-9 w-9 rounded-lg bg-slate-900 object-contain p-1"
                    />
                    <div>
                      <p className="font-medium text-white">{product.name}</p>
                      <p className="text-xs text-slate-400">{product.sku}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-rose-500/20 px-2.5 py-0.5 text-xs font-bold text-rose-300">
                      {product.stock} left
                    </span>
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      className="text-xs font-semibold text-indigo-400 hover:underline"
                    >
                      Edit
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-4 text-sm font-bold text-white">
            Top-Selling Products
          </h2>
          {metrics.topProducts.length === 0 ? (
            <p className="text-sm text-slate-400">No sales recorded yet.</p>
          ) : (
            <div className="space-y-2.5">
              {metrics.topProducts.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-white">{item.name}</p>
                    <p className="text-xs text-slate-400">
                      {item.unitsSold} units sold
                    </p>
                  </div>
                  <span className="font-bold text-emerald-400">
                    {formatPrice(item.revenue)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

async function RecentOrdersPanel() {
  const orders = (await getAdminOrders()).slice(0, 8);

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-bold text-white">Recent Orders</h2>
        <Link
          href="/admin/orders"
          className="text-xs font-semibold text-indigo-400 hover:underline"
        >
          Manage all orders &rarr;
        </Link>
      </div>
      {orders.length === 0 ? (
        <p className="text-sm text-slate-400">No orders recorded yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
              <tr>
                <th className="py-2.5 pr-4">Order #</th>
                <th className="py-2.5 pr-4">Customer</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5 pr-4">Total</th>
                <th className="py-2.5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {orders.map((order) => (
                <tr key={order.id}>
                  <td className="py-3 pr-4 font-mono text-xs text-slate-300">
                    {order.orderNumber}
                  </td>
                  <td className="py-3 pr-4 text-white">{order.userName}</td>
                  <td className="py-3 pr-4">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                        getStatusBadgeClasses(order.status),
                      )}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="py-3 pr-4 font-bold text-emerald-400">
                    {formatPrice(order.total, order.currency)}
                  </td>
                  <td className="py-3 text-right">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="text-xs font-semibold text-indigo-400 hover:underline"
                    >
                      View &rarr;
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

async function AdminDashboardBody() {
  await requireAdmin("/admin");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Dashboard Overview
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Real-time MongoDB aggregations across orders, RevenueEntry ledger,
          inventory, and top products.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl bg-slate-900"
              />
            ))}
          </div>
        }
      >
        <AdminDashboardMetricsContent />
      </Suspense>

      <Suspense
        fallback={
          <div className="h-56 animate-pulse rounded-2xl bg-slate-900" />
        }
      >
        <RecentOrdersPanel />
      </Suspense>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-2xl bg-slate-900" />
      }
    >
      <AdminDashboardBody />
    </Suspense>
  );
}
