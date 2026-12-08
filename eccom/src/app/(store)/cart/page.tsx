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
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E3EFE7] text-[#143A2A]">
            <svg
              aria-hidden="true"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#1A1D1B]">
              Your Shopping Cart
            </h1>
            <p className="mt-1 text-sm text-[#646862]">
              Free shipping on orders over $200 &bull; Cash on Delivery checkout.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {items.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="text-xs font-semibold text-rose-600 hover:underline"
            >
              Clear cart
            </button>
          )}
          <Link
            href="/products"
            className="text-xs font-semibold text-[#143A2A] hover:underline"
          >
            Continue Shopping &rarr;
          </Link>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D7CFC0] bg-white p-12 text-center">
          <h2 className="text-lg font-semibold text-[#1A1D1B]">
            Your cart is empty
          </h2>
          <p className="mt-1 text-sm text-[#646862]">
            Browse our catalog and add items to begin checkout.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex rounded-full bg-[#143A2A] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1B4D38]"
          >
            Shop Products
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="divide-y divide-[#E6DFD3] rounded-2xl border border-[#E6DFD3] bg-white lg:col-span-2">
            {items.map((item) => (
              <div
                key={`${item.productId}-${item.variant ?? "default"}`}
                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-4">
                  <Image
                    src={item.image}
                    alt={item.name}
                    width={72}
                    height={72}
                    className="h-18 w-18 rounded-xl bg-[#EFEAE0]/80 object-cover"
                  />
                  <div>
                    <Link
                      href={`/products/${item.productId}`}
                      className="font-semibold text-[#1A1D1B] hover:text-[#143A2A]"
                    >
                      {item.name}
                    </Link>
                    {item.variant && (
                      <p className="mt-0.5 text-xs text-[#646862]">
                        Variant: {item.variant}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-[#767A73]">
                      Unit: {formatPrice(item.price)} &bull; Stock: {item.stock}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
                  <div className="inline-flex items-center rounded-full border border-[#E6DFD3] bg-[#FAF7F2] p-1">
                    <button
                      type="button"
                      aria-label={`Decrease ${item.name} quantity`}
                      disabled={item.quantity <= 1}
                      onClick={() =>
                        decreaseQuantity(item.productId, item.variant)
                      }
                      className="h-7 w-7 rounded-full text-sm font-bold text-[#1A1D1B] hover:bg-[#EFEAE0] disabled:opacity-40"
                    >
                      -
                    </button>
                    <span className="min-w-7 text-center text-sm font-semibold text-[#1A1D1B]">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase ${item.name} quantity`}
                      disabled={item.quantity >= item.stock}
                      onClick={() =>
                        increaseQuantity(item.productId, item.variant)
                      }
                      className="h-7 w-7 rounded-full text-sm font-bold text-[#1A1D1B] hover:bg-[#EFEAE0] disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>

                  <span className="min-w-20 text-right text-sm font-bold text-[#1A1D1B]">
                    {formatPrice(item.price * item.quantity)}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeItem(item.productId, item.variant)}
                    className="text-xs font-medium text-rose-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="h-fit space-y-4 rounded-2xl border border-[#E6DFD3] bg-white p-6">
            <h2 className="text-lg font-bold text-[#1A1D1B]">Order Summary</h2>
            <div className="space-y-2 border-b border-[#E6DFD3] pb-4 text-sm">
              <div className="flex justify-between text-[#646862]">
                <span>Subtotal</span>
                <span className="font-medium text-[#1A1D1B]">
                  {formatPrice(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#646862]">
                <span>Shipping</span>
                <span>
                  {shippingFee === 0 ? (
                    <span className="font-semibold text-[#14532D]">Free</span>
                  ) : (
                    formatPrice(shippingFee)
                  )}
                </span>
              </div>
            </div>
            <div className="flex justify-between text-base font-bold text-[#1A1D1B]">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
            <button
              type="button"
              onClick={handleProceedToCheckout}
              className="block w-full rounded-full bg-[#143A2A] py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-[#1B4D38]"
            >
              Proceed to Checkout &rarr;
            </button>
            <Link
              href="/products"
              className="block text-center text-xs font-medium text-[#646862] hover:text-[#143A2A]"
            >
              &larr; Continue Shopping
            </Link>
          </aside>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#E6DFD3] bg-white p-5 text-xs text-[#646862] sm:grid-cols-3">
        <div>
          <p className="font-semibold text-[#1A1D1B]">Cash on Delivery</p>
          <p>Pay safely upon order delivery</p>
        </div>
        <div>
          <p className="font-semibold text-[#1A1D1B]">Fast Dispatch</p>
          <p>Free shipping over $200</p>
        </div>
        <div>
          <p className="font-semibold text-[#1A1D1B]">7-Day Return Window</p>
          <p>Protected returns in your order portal</p>
        </div>
      </div>
    </div>
  );
}
