"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { useMounted } from "@/hooks/useMounted";
import { placeOrderAction } from "@/lib/actions/order.actions";
import { useCartStore } from "@/lib/stores/cart.store";
import { formatPrice } from "@/lib/utils";
import {
  checkoutAddressSchema,
  type CheckoutAddressInput,
} from "@/lib/validations/checkout.schema";
import type { CartItem, SessionUser } from "@/types";

interface CheckoutClientProps {
  user: SessionUser;
  dbCartItems: CartItem[];
}

function getShippingFee(subtotal: number): number {
  if (subtotal <= 0 || subtotal >= 200) return 0;
  return 12;
}

export function CheckoutClient({ user, dbCartItems }: CheckoutClientProps) {
  const mounted = useMounted();
  const hasHydrated = useCartStore((state) => state._hasHydrated);
  const storeItems = useCartStore((state) => state.items);
  const readyForStore = mounted && hasHydrated;
  const items = readyForStore && storeItems.length > 0 ? storeItems : dbCartItems;

  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutAddressInput>({
    resolver: zodResolver(checkoutAddressSchema),
    defaultValues: {
      fullName: user.name,
      phone: "",
      addressLine: "",
      city: "",
      state: "",
      pincode: "",
    },
  });

  if (!readyForStore && dbCartItems.length === 0) {
    return (
      <div className="h-72 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-900" />
    );
  }

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const shippingFee = getShippingFee(subtotal);
  const total = subtotal + shippingFee;

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-12 text-center dark:border-slate-700 dark:bg-slate-900/40">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          Your cart is empty
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Add products to your cart before proceeding to checkout.
        </p>
        <Link
          href="/products"
          className="mt-5 inline-flex rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white dark:bg-emerald-500 dark:text-slate-950"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  function onSubmit(values: CheckoutAddressInput) {
    setServerError(null);
    startTransition(async () => {
      if (storeItems.length > 0) {
        await fetch("/api/cart", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "replace",
            items: storeItems.map((item) => ({
              productId: item.productId,
              variant: item.variant,
              quantity: item.quantity,
            })),
          }),
        }).catch(() => {});
      }

      const result = await placeOrderAction(values);
      if (result && !result.success) {
        if (result.fieldErrors) {
          for (const [key, messages] of Object.entries(result.fieldErrors)) {
            if (messages?.[0]) {
              setError(key as keyof CheckoutAddressInput, {
                message: messages[0],
              });
            }
          }
        }
        setServerError(result.message);
      }
    });
  }

  const busy = isPending || isSubmitting;

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="grid gap-8 lg:grid-cols-3"
    >
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2 dark:border-slate-800 dark:bg-slate-900/60">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Shipping Address
          </h2>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
            Payment: Cash on Delivery (COD)
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="checkout-fullName"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Full name
            </label>
            <input
              id="checkout-fullName"
              type="text"
              autoComplete="name"
              aria-invalid={Boolean(errors.fullName)}
              aria-describedby={
                errors.fullName ? "checkout-fullName-error" : undefined
              }
              {...register("fullName")}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
            {errors.fullName && (
              <p
                id="checkout-fullName-error"
                role="alert"
                className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {errors.fullName.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="checkout-phone"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Phone number
            </label>
            <input
              id="checkout-phone"
              type="tel"
              autoComplete="tel"
              placeholder="+1 206 555 0198"
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={
                errors.phone ? "checkout-phone-error" : undefined
              }
              {...register("phone")}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
            {errors.phone && (
              <p
                id="checkout-phone-error"
                role="alert"
                className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {errors.phone.message}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="checkout-addressLine"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Address line
            </label>
            <input
              id="checkout-addressLine"
              type="text"
              autoComplete="street-address"
              placeholder="742 Evergreen Terrace, Apt 4B"
              aria-invalid={Boolean(errors.addressLine)}
              aria-describedby={
                errors.addressLine ? "checkout-addressLine-error" : undefined
              }
              {...register("addressLine")}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
            {errors.addressLine && (
              <p
                id="checkout-addressLine-error"
                role="alert"
                className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {errors.addressLine.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="checkout-city"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              City
            </label>
            <input
              id="checkout-city"
              type="text"
              autoComplete="address-level2"
              placeholder="Seattle"
              aria-invalid={Boolean(errors.city)}
              aria-describedby={
                errors.city ? "checkout-city-error" : undefined
              }
              {...register("city")}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
            {errors.city && (
              <p
                id="checkout-city-error"
                role="alert"
                className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {errors.city.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="checkout-state"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              State
            </label>
            <input
              id="checkout-state"
              type="text"
              autoComplete="address-level1"
              placeholder="Washington"
              aria-invalid={Boolean(errors.state)}
              aria-describedby={
                errors.state ? "checkout-state-error" : undefined
              }
              {...register("state")}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
            {errors.state && (
              <p
                id="checkout-state-error"
                role="alert"
                className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {errors.state.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="checkout-pincode"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Pincode / Postal Code
            </label>
            <input
              id="checkout-pincode"
              type="text"
              autoComplete="postal-code"
              placeholder="98101"
              aria-invalid={Boolean(errors.pincode)}
              aria-describedby={
                errors.pincode ? "checkout-pincode-error" : undefined
              }
              {...register("pincode")}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
            {errors.pincode && (
              <p
                id="checkout-pincode-error"
                role="alert"
                className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {errors.pincode.message}
              </p>
            )}
          </div>
        </div>

        {serverError && (
          <p
            role="alert"
            className="rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300"
          >
            {serverError}
          </p>
        )}
      </div>

      <aside className="h-fit space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/60">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Order Summary
        </h2>
        <ul className="space-y-2 border-b border-slate-100 pb-4 text-sm dark:border-slate-800">
          {items.map((item) => (
            <li
              key={`${item.productId}-${item.variant ?? "default"}`}
              className="flex justify-between gap-2 text-slate-700 dark:text-slate-300"
            >
              <span className="truncate">
                {item.name}
                {item.variant ? ` (${item.variant})` : ""} &times;{" "}
                {item.quantity}
              </span>
              <span className="shrink-0 font-semibold">
                {formatPrice(item.price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>

        <div className="space-y-1.5 border-b border-slate-100 pb-4 text-sm dark:border-slate-800">
          <div className="flex justify-between text-slate-600 dark:text-slate-400">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div className="flex justify-between text-slate-600 dark:text-slate-400">
            <span>Shipping Fee</span>
            <span>
              {shippingFee === 0 ? "Free" : formatPrice(shippingFee)}
            </span>
          </div>
          <div className="flex justify-between text-slate-600 dark:text-slate-400">
            <span>Payment Method</span>
            <span className="font-semibold text-slate-900 dark:text-white">
              Cash on Delivery
            </span>
          </div>
        </div>

        <div className="flex justify-between text-base font-bold text-slate-900 dark:text-white">
          <span>Total</span>
          <span>{formatPrice(total)}</span>
        </div>

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-full bg-slate-900 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-600 disabled:opacity-50 dark:bg-emerald-500 dark:text-slate-950"
        >
          {busy ? "Placing Order..." : "Place Cash on Delivery Order"}
        </button>
      </aside>
    </form>
  );
}
