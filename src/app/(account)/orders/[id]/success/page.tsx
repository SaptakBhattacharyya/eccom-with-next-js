import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ClearCartOnSuccess } from "@/components/checkout/ClearCartOnSuccess";
import { getOrderByIdForUser } from "@/lib/account-data";
import { requireSession } from "@/lib/auth";
import { formatPrice } from "@/lib/utils";
import AccountLoading from "../../../loading";

async function OrderSuccessContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireSession(`/orders/${id}/success`);
  const order = await getOrderByIdForUser(id, session);

  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <ClearCartOnSuccess />

      <div className="rounded-3xl border border-emerald-200 bg-emerald-50/70 p-8 dark:border-emerald-900/60 dark:bg-emerald-950/30">
        <span className="inline-flex rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
          Order Confirmed &bull; {order.status}
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Thank you for your order!
        </h1>
        <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
          Order Number:{" "}
          <span className="font-mono font-bold text-slate-900 dark:text-white">
            {order.orderNumber}
          </span>{" "}
          &bull; Payment Method: Cash on Delivery ({order.paymentMethod})
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={`/orders/${order.id}`}
            className="rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-600 dark:bg-emerald-500 dark:text-slate-950"
          >
            View Order
          </Link>
          <Link
            href="/products"
            className="rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            Continue Shopping
          </Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2 dark:border-slate-800 dark:bg-slate-900/60">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Items Ordered ({order.items.length})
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
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {item.name}
                    </p>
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

        <aside className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/60">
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
              <span>Shipping</span>
              <span>
                {order.shippingFee === 0
                  ? "Free"
                  : formatPrice(order.shippingFee, order.currency)}
              </span>
            </div>
            <div className="flex justify-between text-base font-bold text-slate-900 dark:text-white">
              <span>Total</span>
              <span>{formatPrice(order.total, order.currency)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function OrderSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<AccountLoading />}>
      <OrderSuccessContent params={params} />
    </Suspense>
  );
}
