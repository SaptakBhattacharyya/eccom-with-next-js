"use client";

import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMounted } from "@/hooks/useMounted";
import { useCartStore } from "@/lib/stores/cart.store";
import { formatPrice } from "@/lib/utils";

function getShippingFee(subtotal: number): number {
  if (subtotal <= 0 || subtotal >= 200) return 0;
  return 12;
}

export default function CartPage() {
  const router = useRouter();
  const mounted = useMounted();
  const { status } = useSession();
  const hasHydrated = useCartStore((state) => state._hasHydrated);
  const items = useCartStore((state) => state.items);
  const increaseQuantity = useCartStore((state) => state.increaseQuantity);
  const decreaseQuantity = useCartStore((state) => state.decreaseQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);

  if (!mounted || !hasHydrated) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-64 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-900" />
      </div>
    );
  }

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const shippingFee = getShippingFee(subtotal);
  const total = subtotal + shippingFee;

  function handleProceedToCheckout() {
    if (status === "authenticated") {
      router.push("/checkout");
    } else {
      router.push("/login?callbackUrl=/checkout");
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Shopping Cart
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Free shipping on orders over $200 &bull; Cash on Delivery checkout.
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-semibold text-rose-600 hover:underline dark:text-rose-400"
          >
            Clear cart
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-12 text-center dark:border-slate-700 dark:bg-slate-900/40">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Your cart is empty
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Browse our catalog and add items to begin checkout.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex rounded-full bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-600 dark:bg-emerald-500 dark:text-slate-950"
          >
            Shop Products
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {items.map((item) => (
              <div
                key={`${item.productId}-${item.variant ?? "default"}`}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900/60"
              >
                <div className="flex items-center gap-4">
                  <Image
                    src={item.image}
                    alt={item.name}
                    width={72}
                    height={72}
                    className="h-18 w-18 rounded-xl bg-slate-100 object-contain p-2 dark:bg-slate-900"
                  />
                  <div>
                    <Link
                      href={`/products/${item.productId}`}
                      className="font-semibold text-slate-900 hover:text-emerald-600 dark:text-white"
                    >
                      {item.name}
                    </Link>
                    {item.variant && (
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        Variant: {item.variant}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Unit: {formatPrice(item.price)} &bull; Stock: {item.stock}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
                  <div className="inline-flex items-center rounded-full border border-slate-200 p-1 dark:border-slate-700">
                    <button
                      type="button"
                      aria-label={`Decrease ${item.name} quantity`}
                      disabled={item.quantity <= 1}
                      onClick={() =>
                        decreaseQuantity(item.productId, item.variant)
                      }
                      className="h-7 w-7 rounded-full text-sm font-bold hover:bg-slate-100 disabled:opacity-40 dark:hover:bg-slate-800"
                    >
                      -
                    </button>
                    <span className="min-w-7 text-center text-sm font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase ${item.name} quantity`}
                      disabled={item.quantity >= item.stock}
                      onClick={() =>
                        increaseQuantity(item.productId, item.variant)
                      }
                      className="h-7 w-7 rounded-full text-sm font-bold hover:bg-slate-100 disabled:opacity-40 dark:hover:bg-slate-800"
                    >
                      +
                    </button>
                  </div>

                  <span className="min-w-20 text-right text-sm font-bold text-slate-900 dark:text-white">
                    {formatPrice(item.price * item.quantity)}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeItem(item.productId, item.variant)}
                    className="text-xs font-medium text-rose-600 hover:underline dark:text-rose-400"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="h-fit space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/60">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Order Summary
            </h2>
            <div className="space-y-2 border-b border-slate-100 pb-4 text-sm dark:border-slate-800">
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Shipping Fee</span>
                <span>
                  {shippingFee === 0 ? (
                    <span className="text-emerald-600 dark:text-emerald-400">
                      Free
                    </span>
                  ) : (
                    formatPrice(shippingFee)
                  )}
                </span>
              </div>
            </div>
            <div className="flex justify-between text-base font-bold text-slate-900 dark:text-white">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
            <button
              type="button"
              onClick={handleProceedToCheckout}
              className="block w-full rounded-full bg-[#143A2A] py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-[#1B4D38] dark:bg-emerald-500 dark:text-slate-950"
            >
              Proceed to Checkout &rarr;
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
