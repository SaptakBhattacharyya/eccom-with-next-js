import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OrderUserActions } from "@/components/account/OrderUserActions";
import { getOrderByIdForUser } from "@/lib/account-data";
import { requireSession } from "@/lib/auth";
import { getStatusBadgeClasses } from "@/lib/order-status";
import { cn, formatPrice } from "@/lib/utils";
import AccountLoading from "../../loading";

async function OrderDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireSession(`/orders/${id}`);
  const order = await getOrderByIdForUser(id, session);

  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/orders"
            className="text-xs font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
          >
            &larr; Back to My Orders
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Order {order.orderNumber}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Placed on {new Date(order.createdAt).toLocaleString()} &bull;
            Payment: Cash on Delivery ({order.paymentMethod})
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

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/60">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Items ({order.items.length})
            </h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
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
                      className="h-13 w-13 rounded-lg bg-slate-100 object-contain p-1.5 dark:bg-slate-900"
                    />
                    <div>
                      <Link
                        href={`/products/${item.productId}`}
                        className="text-sm font-semibold text-slate-900 hover:text-emerald-600 dark:text-white"
                      >
                        {item.name}
                      </Link>
                      {item.variant && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {item.variant}
                        </p>
                      )}
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Qty: {item.quantity} &times;{" "}
                        {formatPrice(item.price, order.currency)}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    {formatPrice(item.price * item.quantity, order.currency)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/60">
            <h2 className="mb-4 text-base font-bold text-slate-900 dark:text-white">
              Status Timeline
            </h2>
            <ol className="space-y-3 border-l-2 border-slate-200 pl-4 dark:border-slate-700">
              {order.statusHistory.map((entry, idx) => (
                <li key={idx} className="space-y-0.5 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900 dark:text-white">
                      {entry.status}
                    </span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {entry.role}
                    </span>
                    <span className="text-slate-400">
                      {new Date(entry.changedAt).toLocaleString()}
                    </span>
                  </div>
                  {entry.note && (
                    <p className="text-slate-600 dark:text-slate-400">
                      {entry.note}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </div>

        <aside className="space-y-5">
          <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/60">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Shipping Address
              </h2>
              <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
                {order.shippingAddress.fullName}
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {order.shippingAddress.phone}
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {order.shippingAddress.addressLine}
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                {order.shippingAddress.pincode}
              </p>
            </div>

            <div className="space-y-1.5 border-t border-slate-100 pt-4 text-sm dark:border-slate-800">
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotal, order.currency)}</span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Shipping Fee</span>
                <span>
                  {order.shippingFee === 0
                    ? "Free"
                    : formatPrice(order.shippingFee, order.currency)}
                </span>
              </div>
              <div className="flex justify-between pt-1 text-base font-bold text-slate-900 dark:text-white">
                <span>Total</span>
                <span>{formatPrice(order.total, order.currency)}</span>
              </div>
            </div>
          </div>

          <OrderUserActions
            orderId={order.id}
            status={order.status}
            deliveredAt={order.deliveredAt}
          />
        </aside>
      </div>
    </div>
  );
}

export default function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<AccountLoading />}>
      <OrderDetailContent params={params} />
    </Suspense>
  );
}
