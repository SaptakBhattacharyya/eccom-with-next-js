import { Suspense } from "react";
import { ClientSectionWrapper } from "@/components/products/ClientSectionWrapper";
import { ProductsCatalogClient } from "@/components/products/ProductsCatalogClient";
import { getProductsPage } from "@/lib/catalog";
import type { ProductSortOption } from "@/types";
import ProductsLoading from "./loading";

interface RawSearchParams {
  search?: string;
  page?: string;
  sort?: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  minPrice?: string;
  maxPrice?: string;
}

const VALID_SORTS = new Set<ProductSortOption>([
  "featured",
  "newest",
  "price-asc",
  "price-desc",
  "rating",
]);

async function ProductsCatalogServer({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const raw = await searchParams;
  const search = raw.search?.trim() ?? "";
  const category = raw.category?.trim().toLowerCase() || undefined;
  const subCategory = raw.subCategory?.trim().toLowerCase() || undefined;
  const brand = raw.brand?.trim() || undefined;
  const minPrice =
    raw.minPrice && Number.isFinite(Number(raw.minPrice))
      ? Number(raw.minPrice)
      : undefined;
  const maxPrice =
    raw.maxPrice && Number.isFinite(Number(raw.maxPrice))
      ? Number(raw.maxPrice)
      : undefined;
  const page =
    raw.page && Number.isFinite(Number(raw.page))
      ? Math.max(1, Number(raw.page))
      : 1;
  const sort: ProductSortOption =
    raw.sort && VALID_SORTS.has(raw.sort as ProductSortOption)
      ? (raw.sort as ProductSortOption)
      : "featured";

  const result = await getProductsPage({
    search: search || undefined,
    category,
    subCategory,
    brand,
    minPrice,
    maxPrice,
    sort,
    page,
    limit: 6,
  });

  const filterKey = `${search}|${category ?? ""}|${subCategory ?? ""}|${brand ?? ""}|${minPrice ?? ""}|${maxPrice ?? ""}|${sort}|${page}`;

  return (
    <ClientSectionWrapper
      title="Product Catalog"
      subtitle="Server-paginated ISR (60s) with instant client-side refinement"
    >
      <ProductsCatalogClient
        key={filterKey}
        serverResult={result}
        initialSearch={search}
        initialSort={sort}
      />
    </ClientSectionWrapper>
  );
}

export default function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  return (
    <Suspense fallback={<ProductsLoading />}>
      <ProductsCatalogServer searchParams={searchParams} />
    </Suspense>
  );
}
