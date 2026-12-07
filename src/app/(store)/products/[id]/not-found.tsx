import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900/50">
      <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
        Product Unavailable
      </span>
      <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">
        Product not found
      </h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        The product you looked for may have been removed or the link is invalid.
      </p>
      <Link
        href="/products"
        className="mt-6 inline-flex rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-emerald-500 dark:text-slate-950"
      >
        Browse All Products
      </Link>
    </div>
  );
}
