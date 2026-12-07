import { Suspense, type ReactNode } from "react";
import { ProductsSidebar } from "@/components/products/ProductsSidebar";
import { getCatalogFiltersMeta } from "@/lib/catalog";

export default async function ProductsLayout({
  children,
}: {
  children: ReactNode;
}) {
  const meta = await getCatalogFiltersMeta();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-8 lg:flex-row">
        <Suspense
          fallback={
            <aside className="hidden h-96 w-64 shrink-0 animate-pulse rounded-2xl bg-slate-100 lg:block dark:bg-slate-900" />
          }
        >
          <ProductsSidebar meta={meta} />
        </Suspense>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
