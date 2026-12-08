import { Suspense } from "react";
import { CategoryBrowseView } from "@/components/products/CategoryBrowseView";
import { getStaticCategorySlugParams } from "@/lib/catalog";

export async function generateStaticParams() {
  const paths = await getStaticCategorySlugParams();
  return [{ slug: [] }, ...paths.map((slug) => ({ slug }))];
}

async function StoreOptionalCatchAllContent({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug } = await params;
  return (
    <CategoryBrowseView
      slugSegments={slug ?? []}
      basePath="/store"
      titlePrefix="Store"
    />
  );
}

export default function StoreOptionalCatchAllPage({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-500">
          Loading storefront catalog...
        </div>
      }
    >
      <StoreOptionalCatchAllContent params={params} />
    </Suspense>
  );
}
