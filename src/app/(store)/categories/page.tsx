import Link from "next/link";
import { getCatalogFiltersMeta } from "@/lib/catalog";

export default async function CategoriesPage() {
  const meta = await getCatalogFiltersMeta();

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
          Collections
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Browse All Categories
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Select any category or nested subcategory to view live catalog items.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        {meta.categories.map((cat) => (
          <div
            key={cat.slug}
            className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/60"
          >
            <div className="flex items-center justify-between">
              <Link
                href={`/categories/${cat.slug}`}
                className="text-xl font-bold capitalize text-slate-900 hover:text-emerald-600 dark:text-white dark:hover:text-emerald-400"
              >
                {cat.slug}
              </Link>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {cat.count} products
              </span>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {cat.subCategories.map((sub) => (
                <Link
                  key={sub.slug}
                  href={`/categories/${cat.slug}/${sub.slug}`}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold capitalize text-slate-700 transition-colors hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
                >
                  {sub.slug} ({sub.count})
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
