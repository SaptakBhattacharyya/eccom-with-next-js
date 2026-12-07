import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductBackButton } from "@/components/products/ProductBackButton";
import { ProductCard } from "@/components/products/ProductCard";
import { ProductImageGallery } from "@/components/products/ProductImageGallery";
import { ProductPurchasePanel } from "@/components/products/ProductPurchasePanel";
import { ReviewDeleteButton } from "@/components/products/ReviewDeleteButton";
import { ReviewForm } from "@/components/products/ReviewForm";
import { getSession } from "@/lib/auth";
import {
  getProductByIdOrSlug,
  getProductReviews,
  getRelatedProducts,
  getStaticProductIds,
} from "@/lib/catalog";
import { hasDeliveredPurchase } from "@/lib/services/review.service";
import { formatPrice } from "@/lib/utils";
import type { ReviewItem } from "@/types";
import ProductDetailLoading from "./loading";

export async function generateStaticParams() {
  const ids = await getStaticProductIds();
  return ids.map((id) => ({ id }));
}

async function ProductReviewUserSlot({
  productId,
  reviews,
}: {
  productId: string;
  reviews: ReviewItem[];
}) {
  const session = await getSession();
  const canReview = session
    ? await hasDeliveredPurchase(session.id, productId)
    : false;
  const userReview = session
    ? reviews.find((review) => review.userId === session.id)
    : undefined;

  return (
    <ReviewForm
      productId={productId}
      isAuthenticated={Boolean(session)}
      canReview={canReview}
      existingReview={userReview}
    />
  );
}

async function ReviewOwnerActions({
  reviewId,
  authorId,
}: {
  reviewId: string;
  authorId: string;
}) {
  const session = await getSession();
  const canDelete =
    session && (session.id === authorId || session.role === "ADMIN");
  if (!canDelete) return null;
  return <ReviewDeleteButton reviewId={reviewId} />;
}

async function ReviewsAndRelatedSection({
  productId,
  category,
  avgRating,
  numReviews,
}: {
  productId: string;
  category: string;
  avgRating: number;
  numReviews: number;
}) {
  const [reviews, relatedProducts] = await Promise.all([
    getProductReviews(productId),
    getRelatedProducts(productId, category),
  ]);

  return (
    <div className="space-y-12 pt-4">
      <section className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Customer Reviews ({numReviews || reviews.length})
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Average rating:{" "}
              <span className="font-semibold text-amber-600 dark:text-amber-400">
                &#9733; {avgRating.toFixed(1)} / 5
              </span>
            </p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            {reviews.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 p-6 text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
                No reviews yet. Verified buyers can share the first review!
              </p>
            ) : (
              reviews.map((review) => (
                <article
                  key={review.id}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">
                        {review.userName}
                      </span>
                      {review.verifiedPurchase && (
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                          Verified Purchase
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                        {"★".repeat(review.rating)}
                        {"☆".repeat(Math.max(0, 5 - review.rating))}
                      </span>
                      <Suspense fallback={null}>
                        <ReviewOwnerActions
                          reviewId={review.id}
                          authorId={review.userId}
                        />
                      </Suspense>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                    {review.comment}
                  </p>
                </article>
              ))
            )}
          </div>

          <Suspense
            fallback={
              <div className="h-44 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
            }
          >
            <ProductReviewUserSlot productId={productId} reviews={reviews} />
          </Suspense>
        </div>
      </section>

      {relatedProducts.length > 0 && (
        <section className="space-y-5">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Related Products
          </h2>
          <div className="grid gap-6 sm:grid-cols-2">
            {relatedProducts.slice(0, 2).map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

async function ProductDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductByIdOrSlug(id);

  if (!product) {
    notFound();
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ProductBackButton />
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400"
        >
          <Link href="/products" className="hover:underline">
            Products
          </Link>
          <span>/</span>
          <Link
            href={`/categories/${product.category}`}
            className="capitalize hover:underline"
          >
            {product.category}
          </Link>
          <span>/</span>
          <Link
            href={`/categories/${product.category}/${product.subCategory}`}
            className="capitalize hover:underline"
          >
            {product.subCategory}
          </Link>
        </nav>
      </div>

      <div className="grid gap-8 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 md:grid-cols-2 dark:border-slate-800 dark:bg-slate-900/50">
        <ProductImageGallery images={product.images} name={product.name} />

        <div className="flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold capitalize text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                {product.brand}
              </span>
              <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
                &#9733; {product.rating.toFixed(1)} ({product.numReviews}{" "}
                reviews)
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                SKU: {product.sku}
              </span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              {product.name}
            </h1>

            <p className="text-2xl font-bold text-slate-900 dark:text-white">
              {formatPrice(product.price, product.currency)}
            </p>

            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {product.description}
            </p>

            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Availability:{" "}
              <span
                className={
                  product.stock > 0
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-rose-600"
                }
              >
                {product.stock > 0
                  ? `${product.stock} units in stock`
                  : "Out of stock"}
              </span>
            </p>
          </div>

          <ProductPurchasePanel
            productId={product.id}
            name={product.name}
            slug={product.slug}
            price={product.price}
            image={product.image}
            stock={product.stock}
            variants={product.variants}
          />
        </div>
      </div>

      <Suspense
        fallback={
          <div className="space-y-4 rounded-2xl border border-slate-200 p-6 dark:border-slate-800">
            <div className="h-6 w-48 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
            <div className="h-32 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
          </div>
        }
      >
        <ReviewsAndRelatedSection
          productId={product.id}
          category={product.category}
          avgRating={product.rating}
          numReviews={product.numReviews}
        />
      </Suspense>
    </div>
  );
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<ProductDetailLoading />}>
      <ProductDetailContent params={params} />
    </Suspense>
  );
}
