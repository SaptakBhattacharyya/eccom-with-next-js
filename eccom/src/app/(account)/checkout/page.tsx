import { Suspense } from "react";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";
import { requireSession } from "@/lib/auth";
import { getUserCart } from "@/lib/services/cart.service";

async function CheckoutServerContent() {
  const user = await requireSession("/checkout");
  const dbCartItems = await getUserCart(user.id);
  return <CheckoutClient user={user} dbCartItems={dbCartItems} />;
}

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Checkout
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Verify your shipping details and confirm your Cash on Delivery order.
        </p>
      </div>
      <Suspense
        fallback={
          <div className="h-72 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-900" />
        }
      >
        <CheckoutServerContent />
      </Suspense>
    </div>
  );
}
