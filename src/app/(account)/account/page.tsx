import Link from "next/link";
import { Suspense } from "react";
import { getUserOrders, getUserWishlistProducts } from "@/lib/account-data";
import { requireSession } from "@/lib/auth";
import AccountLoading from "../loading";

async function AccountOverviewContent() {
  const session = await requireSession("/account");
  const [orders, wishlist] = await Promise.all([
    getUserOrders(session.id),
    getUserWishlistProducts(session.id),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Welcome back, {session.name}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Manage your orders, wishlist, and shipping preferences.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/60">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Total Orders
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {orders.length}
          </p>
          <Link
            href="/orders"
            className="mt-3 inline-block text-xs font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
          >
            View My Orders &rarr;
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/60">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Wishlist Items
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {wishlist.length}
          </p>
          <Link
            href="/wishlist"
            className="mt-3 inline-block text-xs font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
          >
            Open Wishlist &rarr;
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/60">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Account Role
          </p>
          <p className="mt-2 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {session.role}
          </p>
          <Link
            href="/profile"
            className="mt-3 inline-block text-xs font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
          >
            View Profile &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={<AccountLoading />}>
      <AccountOverviewContent />
    </Suspense>
  );
}
