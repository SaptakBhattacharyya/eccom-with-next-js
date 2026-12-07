import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/products/ProductCard";
import { getCatalogFiltersMeta, getProductsPage } from "@/lib/catalog";

interface CategoryBrowseViewProps {
  slugSegments?: string[];
  basePath: "/categories" | "/shop" | "/store";
  titlePrefix?: string;
}

/**
 * Shared Server Component for /categories/[...slug], /shop/[...slug], and /store/[[...slug]].
 */
export async function CategoryBrowseView({
  slugSegments = [],
  basePath,
  titlePrefix = "Category",
}: CategoryBrowseViewProps) {
  const [categorySlug, subCategorySlug, ...rest] = slugSegments.map((s) =>
    s.toLowerCase(),
  );

  if (rest.length > 0) {
    notFound();
  }

  const meta = await getCatalogFiltersMeta();

  if (!categorySlug) {
    const allProducts = await getProductsPage({ limit: 12 });
    return (
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        <div>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
            Storefront Catalog
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            All Categories &amp; Featured Products
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Browse by category or inspect all {allProducts.total} available items.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {meta.categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`${basePath}/${cat.slug}`}
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold capitalize text-slate-700 hover:border-emerald-500 hover:text-emerald-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              {cat.slug} ({cat.count})
            </Link>
          ))}
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {allProducts.products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    );
  }

  const matchedCategory = meta.categories.find((c) => c.slug === categorySlug);
  if (!matchedCategory) {
    notFound();
  }

  if (
    subCategorySlug &&
    !matchedCategory.subCategories.some((s) => s.slug === subCategorySlug)
  ) {
    notFound();
  }

  const result = await getProductsPage({
    category: categorySlug,
    subCategory: subCategorySlug,
    limit: 24,
  });

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-3">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400"
        >
          <Link href="/" className="hover:text-slate-900 dark:hover:text-white">
            Home
          </Link>
          <span>/</span>
          <Link
            href="/categories"
            className="hover:text-slate-900 dark:hover:text-white"
          >
            Categories
          </Link>
          <span>/</span>
          <Link
            href={`${basePath}/${categorySlug}`}
            className="capitalize hover:text-slate-900 dark:hover:text-white"
          >
            {categorySlug}
          </Link>
          {subCategorySlug && (
            <>
              <span>/</span>
              <span className="capitalize text-slate-900 dark:text-white">
                {subCategorySlug}
              </span>
            </>
          )}
        </nav>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold capitalize tracking-tight text-slate-900 dark:text-white">
              {subCategorySlug
                ? `${categorySlug} / ${subCategorySlug}`
                : `${titlePrefix}: ${categorySlug}`}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {result.total} {result.total === 1 ? "product" : "products"} in
              this collection
            </p>
          </div>
          <Link
            href={
              subCategorySlug
                ? `/products?category=${categorySlug}&subCategory=${subCategorySlug}`
                : `/products?category=${categorySlug}`
            }
            className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Open with full filters &rarr;
          </Link>
        </div>

        <div className="flex flex-wrap gap-2 pt-2">
          <Link
            href={`${basePath}/${categorySlug}`}
            className={
              !subCategorySlug
                ? "rounded-full bg-slate-900 px-3.5 py-1.5 text-xs font-semibold capitalize text-white dark:bg-emerald-500 dark:text-slate-950"
                : "rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold capitalize text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
            }
          >
            All {categorySlug}
          </Link>
          {matchedCategory.subCategories.map((sub) => (
            <Link
              key={sub.slug}
              href={`${basePath}/${categorySlug}/${sub.slug}`}
              className={
                subCategorySlug === sub.slug
                  ? "rounded-full bg-slate-900 px-3.5 py-1.5 text-xs font-semibold capitalize text-white dark:bg-emerald-500 dark:text-slate-950"
                  : "rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold capitalize text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
              }
            >
              {sub.slug} ({sub.count})
            </Link>
          ))}
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {result.products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
