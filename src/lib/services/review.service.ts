import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { serializeReview } from "@/lib/serializers";
import { OrderModel, ProductModel, ReviewModel } from "@/models";
import type { ReviewItem, SessionUser } from "@/types";
import { ServiceError } from "./errors";

async function recomputeProductRating(productObjectId: mongoose.Types.ObjectId) {
  const agg = await ReviewModel.aggregate<{
    avgRating: number;
    count: number;
  }>([
    { $match: { product: productObjectId } },
    {
      $group: {
        _id: "$product",
        avgRating: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);

  const numReviews = agg[0]?.count ?? 0;
  const rating = numReviews > 0 ? Number(agg[0].avgRating.toFixed(1)) : 0;

  await ProductModel.updateOne(
    { _id: productObjectId },
    { $set: { rating, numReviews } },
  );
}

export async function hasDeliveredPurchase(
  userId: string,
  productId: string,
): Promise<boolean> {
  if (
    !mongoose.Types.ObjectId.isValid(userId) ||
    !mongoose.Types.ObjectId.isValid(productId)
  ) {
    return false;
  }

  await connectToDatabase();
  const exists = await OrderModel.exists({
    user: new mongoose.Types.ObjectId(userId),
    status: "DELIVERED",
    "items.product": new mongoose.Types.ObjectId(productId),
  });
  return Boolean(exists);
}

export async function getReviewsForProduct(
  productId: string,
): Promise<ReviewItem[]> {
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    return [];
  }
  await connectToDatabase();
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

  const verifiedUserIds = new Set(deliveredBuyers.map((id) => id.toString()));

  return docs.map((doc) => {
    const serialized = serializeReview(doc);
    return {
      ...serialized,
      verifiedPurchase: verifiedUserIds.has(serialized.userId),
    };
  });
}

export async function upsertUserReview(
  productId: string,
  actor: SessionUser,
  rating: number,
  comment: string,
): Promise<{ review: ReviewItem; slug: string }> {
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw new ServiceError(400, "Invalid product ID.");
  }

  await connectToDatabase();
  const product = await ProductModel.findById(productId);
  if (!product) {
    throw new ServiceError(404, "Product not found.");
  }

  const userObjectId = new mongoose.Types.ObjectId(actor.id);
  const deliveredPurchase = await OrderModel.exists({
    user: userObjectId,
    status: "DELIVERED",
    "items.product": product._id,
  });

  if (!deliveredPurchase) {
    throw new ServiceError(
      403,
      "Only customers with a delivered order containing this product can leave a review.",
    );
  }

  const upserted = await ReviewModel.findOneAndUpdate(
    { product: product._id, user: userObjectId },
    {
      $set: {
        rating,
        comment: comment.trim(),
      },
    },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
  )
    .populate("user", "name")
    .lean();

  await recomputeProductRating(product._id);

  return {
    review: {
      ...serializeReview(upserted!),
      verifiedPurchase: true,
    },
    slug: product.slug,
  };
}

export async function deleteReviewAuthorized(
  reviewId: string,
  actor: SessionUser,
): Promise<{ productId: string; slug?: string }> {
  if (!mongoose.Types.ObjectId.isValid(reviewId)) {
    throw new ServiceError(400, "Invalid review ID.");
  }

  await connectToDatabase();
  const review = await ReviewModel.findById(reviewId);
  if (!review) {
    throw new ServiceError(404, "Review not found.");
  }

  if (actor.role !== "ADMIN" && review.user.toString() !== actor.id) {
    throw new ServiceError(403, "You can only delete your own reviews.");
  }

  const productId = review.product.toString();
  const product = await ProductModel.findById(review.product, { slug: 1 }).lean();

  await ReviewModel.deleteOne({ _id: review._id });
  await recomputeProductRating(review.product);

  return { productId, slug: product?.slug };
}

export async function getAllReviewsAdmin(): Promise<
  Array<ReviewItem & { productName?: string }>
> {
  await connectToDatabase();
  const [reviews, products] = await Promise.all([
    ReviewModel.find({}).populate("user", "name").sort({ createdAt: -1 }).lean(),
    ProductModel.find({}, { name: 1 }).lean(),
  ]);

  const productNameById = new Map(
    products.map((p) => [p._id.toString(), p.name]),
  );

  return reviews.map((doc) => {
    const base = serializeReview(doc);
    return {
      ...base,
      productName: productNameById.get(base.productId) ?? "Deleted product",
    };
  });
}
