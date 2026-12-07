import { Suspense } from "react";
import { CategoryBrowseView } from "@/components/products/CategoryBrowseView";
import { getStaticCategorySlugParams } from "@/lib/catalog";

export async function generateStaticParams() {
  const paths = await getStaticCategorySlugParams();
  return paths.map((slug) => ({ slug }));
}

async function CategoryRouteContent({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  return (
    <CategoryBrowseView
      slugSegments={slug}
      basePath="/categories"
      titlePrefix="Category"
    />
  );
}

export default function NestedCategoryPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-500">
          Loading category products...
        </div>
      }
    >
      <CategoryRouteContent params={params} />
    </Suspense>
  );
}
