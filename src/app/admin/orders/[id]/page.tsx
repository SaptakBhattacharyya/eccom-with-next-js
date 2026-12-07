import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminOrderTransitionActions } from "@/components/admin/AdminOrderTransitionActions";
import { requireAdmin } from "@/lib/auth";
import { getStatusBadgeClasses } from "@/lib/order-status";
import { getOrderByIdAuthorized } from "@/lib/services/order.service";
import { cn, formatPrice } from "@/lib/utils";
import AdminLoading from "../../loading";

async function AdminOrderDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const admin = await requireAdmin(`/admin/orders/${id}`);

  let order;
  try {
    order = await getOrderByIdAuthorized(id, admin);
  } catch {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/orders"
            className="text-xs font-semibold text-indigo-400 hover:underline"
          >
            &larr; Back to Admin Orders
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-white">
            Order {order.orderNumber}
          </h1>
          <p className="text-xs text-slate-400">
            Customer: {order.userName} ({order.userEmail}) &bull;{" "}
            {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>

        <span
          className={cn(
            "rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider",
            getStatusBadgeClasses(order.status),
          )}
        >
          {order.status}
        </span>
      </div>

      <AdminOrderTransitionActions
        orderId={order.id}
        currentStatus={order.status}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-base font-bold text-white">
              Items ({order.items.length})
            </h2>
            <div className="divide-y divide-slate-800">
              {order.items.map((item, idx) => (
                <div
                  key={`${item.productId}-${idx}`}
                  className="flex items-center justify-between gap-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <Image
                      src={item.image}
                      alt={item.name}
                      width={52}
                      height={52}
                      className="h-13 w-13 rounded-lg bg-slate-950 object-contain p-1.5"
                    />
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {item.name}
                      </p>
                      {item.variant && (
                        <p className="text-xs text-slate-400">{item.variant}</p>
                      )}
                      <p className="text-xs text-slate-400">
                        Qty: {item.quantity} &times;{" "}
                        {formatPrice(item.price, order.currency)}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-emerald-400">
                    {formatPrice(item.price * item.quantity, order.currency)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="mb-4 text-base font-bold text-white">
              Status History
            </h2>
            <ol className="space-y-3 border-l-2 border-slate-700 pl-4">
              {order.statusHistory.map((entry, idx) => (
                <li key={idx} className="space-y-0.5 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-white">{entry.status}</span>
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-slate-300">
                      {entry.role}
                    </span>
                    <span className="text-slate-400">
                      {new Date(entry.changedAt).toLocaleString()}
                    </span>
                  </div>
                  {entry.note && (
                    <p className="text-slate-300">{entry.note}</p>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </div>

        <aside className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-6 h-fit">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Shipping Address
            </h2>
            <p className="mt-2 text-sm font-semibold text-white">
              {order.shippingAddress.fullName}
            </p>
            <p className="text-sm text-slate-300">
              {order.shippingAddress.phone}
            </p>
            <p className="text-sm text-slate-300">
              {order.shippingAddress.addressLine}
            </p>
            <p className="text-sm text-slate-300">
              {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
              {order.shippingAddress.pincode}
            </p>
          </div>

          <div className="space-y-1.5 border-t border-slate-800 pt-4 text-sm">
            <div className="flex justify-between text-slate-400">
              <span>Subtotal</span>
              <span>{formatPrice(order.subtotal, order.currency)}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Shipping</span>
              <span>
                {order.shippingFee === 0
                  ? "Free"
                  : formatPrice(order.shippingFee, order.currency)}
              </span>
            </div>
            <div className="flex justify-between pt-1 text-base font-bold text-white">
              <span>Total ({order.paymentMethod})</span>
              <span className="text-emerald-400">
                {formatPrice(order.total, order.currency)}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AdminOrderDetailContent params={params} />
    </Suspense>
  );
}
