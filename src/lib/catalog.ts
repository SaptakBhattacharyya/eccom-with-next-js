import { cacheLife, cacheTag } from "next/cache";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import mongoose from "mongoose";
import seedProductsData from "../../product.json";
import { OrderModel, ProductModel, ReviewModel } from "@/models";
import type {
  CatalogFiltersMeta,
  CategorySummary,
  PaginatedProductsResult,
  Product,
  ProductQueryParams,
  ReviewItem,
} from "@/types";
import { connectToDatabase } from "./mongodb";
import { serializeProduct, serializeReview } from "./serializers";

const DEFAULT_PAGE_SIZE = 8;

interface SeedProductEntry {
  sku: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  currency: string;
  category: string;
  subCategory: string;
  brand: string;
  image: string;
  variants: Array<{ label: string; options: string[] }>;
  stock: number;
  featured?: boolean;
  rating?: number;
}

function getBuildTimeFallbackProducts(): Product[] {
  return (seedProductsData as SeedProductEntry[]).map((item) => ({
    id: item.slug,
    sku: item.sku,
    name: item.name,
    slug: item.slug,
    description: item.description,
    price: item.price,
    currency: item.currency,
    image: item.image,
    images: [item.image],
    category: item.category,
    subCategory: item.subCategory,
    brand: item.brand,
    variants: item.variants,
    stock: item.stock,
    featured: Boolean(item.featured),
    isActive: true,
    rating: item.rating ?? 4.5,
    numReviews: 0,
  }));
}

async function runWithBuildFallback<T>(
  queryFn: () => Promise<T>,
  fallbackFn: () => T,
): Promise<T> {
  try {
    await connectToDatabase();
    return await queryFn();
  } catch (error) {
    if (process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD) {
      console.warn(
        "[eccom] MongoDB unavailable during build prerender; using product.json fallback for static shell:",
        error instanceof Error ? error.message : String(error),
      );
      return fallbackFn();
    }
    throw error;
  }
}

function escapeRegExp(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildMongoFilter(params: ProductQueryParams): Record<string, unknown> {
  const filter: Record<string, unknown> = { isActive: true };

  if (params.category) {
    filter.category = params.category.toLowerCase();
  }
  if (params.subCategory) {
    filter.subCategory = params.subCategory.toLowerCase();
  }
  if (params.brand) {
    filter.brand = { $regex: `^${escapeRegExp(params.brand)}$`, $options: "i" };
  }
  if (params.minPrice !== undefined || params.maxPrice !== undefined) {
    const priceRange: Record<string, number> = {};
    if (params.minPrice !== undefined && Number.isFinite(params.minPrice)) {
      priceRange.$gte = params.minPrice;
    }
    if (params.maxPrice !== undefined && Number.isFinite(params.maxPrice)) {
      priceRange.$lte = params.maxPrice;
    }
    if (Object.keys(priceRange).length > 0) {
      filter.price = priceRange;
    }
  }
  if (params.search?.trim()) {
    const regex = new RegExp(escapeRegExp(params.search.trim()), "i");
    filter.$or = [
      { name: regex },
      { description: regex },
      { brand: regex },
      { category: regex },
      { subCategory: regex },
    ];
  }

  return filter;
}

function getSortCriteria(
  sort?: ProductQueryParams["sort"],
): Record<string, 1 | -1> {
  switch (sort) {
    case "price-asc":
      return { price: 1, _id: 1 };
    case "price-desc":
      return { price: -1, _id: 1 };
    case "rating":
      return { rating: -1, numReviews: -1 };
    case "newest":
      return { createdAt: -1 };
    case "featured":
    default:
      return { featured: -1, rating: -1, _id: 1 };
  }
}

function filterFallbackProducts(
  items: Product[],
  params: ProductQueryParams,
): PaginatedProductsResult {
  const filtered = items.filter((item) => {
    if (!item.isActive) return false;
    if (params.category && item.category !== params.category.toLowerCase()) {
      return false;
    }
    if (
      params.subCategory &&
      item.subCategory !== params.subCategory.toLowerCase()
    ) {
      return false;
    }
    if (
      params.brand &&
      item.brand.toLowerCase() !== params.brand.toLowerCase()
    ) {
      return false;
    }
    if (params.minPrice !== undefined && item.price < params.minPrice) {
      return false;
    }
    if (params.maxPrice !== undefined && item.price > params.maxPrice) {
      return false;
    }
    if (params.search?.trim()) {
      const q = params.search.trim().toLowerCase();
      const hay =
        `${item.name} ${item.description} ${item.brand} ${item.category} ${item.subCategory}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    switch (params.sort) {
      case "price-asc":
        return a.price - b.price;
      case "price-desc":
        return b.price - a.price;
      case "rating":
        return b.rating - a.rating;
      case "featured":
      default:
        return Number(b.featured) - Number(a.featured) || b.rating - a.rating;
    }
  });

  const page = Math.max(1, params.page ?? 1);
  const limit = Math.max(1, params.limit ?? DEFAULT_PAGE_SIZE);
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * limit;

  return {
    products: sorted.slice(start, start + limit),
    total,
    page: safePage,
    limit,
    totalPages,
  };
}

/**
 * Cached 60-second ISR query for featured storefront products.
 */
export async function getFeaturedProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("isr60");
  cacheTag("products");

  return runWithBuildFallback(
    async () => {
      const docs = await ProductModel.find({ featured: true, isActive: true })
        .sort({ rating: -1, createdAt: -1 })
        .limit(6)
        .lean();
      return docs.map(serializeProduct);
    },
    () => getBuildTimeFallbackProducts().filter((p) => p.featured).slice(0, 6),
  );
}

/**
 * Cached 60-second ISR query for newest active arrivals.
 */
export async function getNewArrivals(): Promise<Product[]> {
  "use cache";
  cacheLife("isr60");
  cacheTag("products");

  return runWithBuildFallback(
    async () => {
      const docs = await ProductModel.find({ isActive: true })
        .sort({ createdAt: -1, _id: -1 })
        .limit(4)
        .lean();
      return docs.map(serializeProduct);
    },
    () => getBuildTimeFallbackProducts().slice(-4).reverse(),
  );
}

/**
 * Cached 60-second ISR query for paginated and filtered products.
 */
export async function getProductsPage(
  params: ProductQueryParams = {},
): Promise<PaginatedProductsResult> {
  "use cache";
  cacheLife("isr60");
  cacheTag("products");

  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(24, Math.max(1, params.limit ?? DEFAULT_PAGE_SIZE));

  return runWithBuildFallback(
    async () => {
      const filter = buildMongoFilter(params);
      const sort = getSortCriteria(params.sort);
      const total = await ProductModel.countDocuments(filter);
      const totalPages = Math.max(1, Math.ceil(total / limit));
      const safePage = Math.min(page, totalPages);
      const docs = await ProductModel.find(filter)
        .sort(sort)
        .skip((safePage - 1) * limit)
        .limit(limit)
        .lean();

      return {
        products: docs.map(serializeProduct),
        total,
        page: safePage,
        limit,
        totalPages,
      };
    },
    () =>
      filterFallbackProducts(getBuildTimeFallbackProducts(), {
        ...params,
        page,
        limit,
      }),
  );
}

/**
 * Cached 60-second ISR query returning categories, subcategories, brands, and price bounds.
 */
export async function getCatalogFiltersMeta(): Promise<CatalogFiltersMeta> {
  "use cache";
  cacheLife("isr60");
  cacheTag("products", "categories");

  return runWithBuildFallback(
    async () => {
      const docs = await ProductModel.find(
        { isActive: true },
        { category: 1, subCategory: 1, brand: 1, price: 1 },
      ).lean();

      return computeFiltersMeta(
        docs.map((d) => ({
          category: d.category,
          subCategory: d.subCategory,
          brand: d.brand,
          price: d.price,
        })),
      );
    },
    () => computeFiltersMeta(getBuildTimeFallbackProducts()),
  );
}

function computeFiltersMeta(
  items: Array<{
    category: string;
    subCategory: string;
    brand: string;
    price: number;
  }>,
): CatalogFiltersMeta {
  const categoryMap = new Map<
    string,
    { count: number; subs: Map<string, number> }
  >();
  const brandsSet = new Set<string>();
  let minPrice = Infinity;
  let maxPrice = 0;

  for (const item of items) {
    const cat = item.category.toLowerCase();
    const sub = item.subCategory.toLowerCase();
    const entry = categoryMap.get(cat) ?? { count: 0, subs: new Map() };
    entry.count += 1;
    entry.subs.set(sub, (entry.subs.get(sub) ?? 0) + 1);
    categoryMap.set(cat, entry);

    if (item.brand) brandsSet.add(item.brand);
    if (item.price < minPrice) minPrice = item.price;
    if (item.price > maxPrice) maxPrice = item.price;
  }

  const categories: CategorySummary[] = Array.from(categoryMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([slug, data]) => ({
      slug,
      count: data.count,
      subCategories: Array.from(data.subs.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([subSlug, count]) => ({ slug: subSlug, count })),
    }));

  return {
    categories,
    brands: Array.from(brandsSet).sort((a, b) => a.localeCompare(b)),
    minPrice: Number.isFinite(minPrice) ? minPrice : 0,
    maxPrice,
  };
}

/**
 * Cached 60-second ISR query for a single active product by MongoDB _id, slug, or SKU.
 */
export async function getProductByIdOrSlug(
  idOrSlug: string,
): Promise<Product | null> {
  "use cache";
  cacheLife("isr60");
  cacheTag("products", `product-${idOrSlug}`);

  return runWithBuildFallback(
    async () => {
      const orClauses: Array<Record<string, unknown>> = [
        { slug: idOrSlug.toLowerCase() },
        { sku: idOrSlug },
      ];
      if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
        orClauses.unshift({ _id: new mongoose.Types.ObjectId(idOrSlug) });
      }
      const doc = await ProductModel.findOne({
        isActive: true,
        $or: orClauses,
      }).lean();
      return doc ? serializeProduct(doc) : null;
    },
    () =>
      getBuildTimeFallbackProducts().find(
        (p) =>
          p.id === idOrSlug ||
          p.slug === idOrSlug.toLowerCase() ||
          p.sku === idOrSlug,
      ) ?? null,
  );
}

/**
 * Cached 60-second ISR query for product reviews with populated author names.
 */
export async function getProductReviews(
  productId: string,
): Promise<ReviewItem[]> {
  "use cache";
  cacheLife("isr60");
  cacheTag(`reviews-${productId}`, `product-${productId}`);

  if (!mongoose.Types.ObjectId.isValid(productId)) {
    return [];
  }

  return runWithBuildFallback(
    async () => {
      const productObjectId = new mongoose.Types.ObjectId(productId);
      const [docs, deliveredBuyers] = await Promise.all([
        ReviewModel.find({ product: productObjectId })
          .populate("user", "name")
          .sort({ createdAt: -1 })
          .lean(),
        OrderModel.distinct("user", {
          status: "DELIVERED",
          "items.product": productObjectId,
        }),
      ]);
      const verifiedSet = new Set(deliveredBuyers.map((id) => id.toString()));
      return docs.map((doc) => {
        const serialized = serializeReview(doc);
        return {
          ...serialized,
          verifiedPurchase: verifiedSet.has(serialized.userId),
        };
      });
    },
    () => [],
  );
}

/**
 * Cached 60-second ISR query for related products in the same category.
 */
export async function getRelatedProducts(
  excludeId: string,
  category: string,
): Promise<Product[]> {
  "use cache";
  cacheLife("isr60");
  cacheTag("products");

  return runWithBuildFallback(
    async () => {
      const filter: Record<string, unknown> = {
        category: category.toLowerCase(),
        isActive: true,
      };
      if (mongoose.Types.ObjectId.isValid(excludeId)) {
        filter._id = { $ne: new mongoose.Types.ObjectId(excludeId) };
      }
      const docs = await ProductModel.find(filter)
        .sort({ featured: -1, rating: -1 })
        .limit(4)
        .lean();
      return docs.map(serializeProduct);
    },
    () =>
      getBuildTimeFallbackProducts()
        .filter(
          (p) =>
            p.category === category.toLowerCase() &&
            p.id !== excludeId &&
            p.slug !== excludeId,
        )
        .slice(0, 4),
  );
}

/**
 * Returns a selected set of product IDs for SSG via generateStaticParams.
 */
export async function getStaticProductIds(): Promise<string[]> {
  const ids = await runWithBuildFallback(
    async () => {
      const docs = await ProductModel.find(
        { featured: true, isActive: true },
        { _id: 1 },
      )
        .limit(8)
        .lean();
      return docs.map((d) => d._id.toString());
    },
    () =>
      getBuildTimeFallbackProducts()
        .filter((p) => p.featured)
        .slice(0, 6)
        .map((p) => p.slug),
  );

  if (ids.length > 0) {
    return ids;
  }

  return getBuildTimeFallbackProducts()
    .filter((p) => p.featured)
    .slice(0, 6)
    .map((p) => p.slug);
}

/**
 * Returns category & category/subcategory segments for generateStaticParams.
 */
export async function getStaticCategorySlugParams(): Promise<string[][]> {
  const meta = await getCatalogFiltersMeta();
  const categories =
    meta.categories.length > 0
      ? meta.categories
      : computeFiltersMeta(getBuildTimeFallbackProducts()).categories;

  const paths: string[][] = [];
  for (const cat of categories) {
    paths.push([cat.slug]);
    for (const sub of cat.subCategories) {
      paths.push([cat.slug, sub.slug]);
    }
  }
  return paths;
}
