import Link from "next/link";

export default function OrderNotFound() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900/50">
      <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
        Order Missing
      </span>
      <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">
        Order not found
      </h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        We couldn&apos;t find an order with that ID in your account.
      </p>
      <Link
        href="/orders"
        className="mt-6 inline-flex rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-emerald-500 dark:text-slate-950"
      >
        Back to My Orders
      </Link>
    </div>
  );
}
