"use server";

import { getSession } from "@/lib/auth";
import { revalidateReviewCaches } from "@/lib/revalidation";
import { ServiceError } from "@/lib/services/errors";
import {
  deleteReviewAuthorized,
  upsertUserReview,
} from "@/lib/services/review.service";
import { formatZodFieldErrors } from "@/lib/validations/helpers";
import { reviewSchema } from "@/lib/validations/review.schema";
import type { ActionResult, ReviewItem } from "@/types";

export async function upsertReviewAction(
  _prevState: ActionResult<ReviewItem>,
  formData: FormData,
): Promise<ActionResult<ReviewItem>> {
  const session = await getSession();
  if (!session) {
    return { success: false, message: "Please sign in to submit a review." };
  }

  const productId = String(formData.get("productId") ?? "");
  const parsed = reviewSchema.safeParse({
    rating: Number(formData.get("rating")),
    comment: String(formData.get("comment") ?? ""),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Please check your review rating and comment.",
      fieldErrors: formatZodFieldErrors(parsed.error),
    };
  }

  try {
    const { review, slug } = await upsertUserReview(
      productId,
      session,
      parsed.data.rating,
      parsed.data.comment,
    );
    revalidateReviewCaches(productId, slug);
    return {
      success: true,
      message: "Your verified review has been saved.",
      data: review,
    };
  } catch (error) {
    if (error instanceof ServiceError) {
      return {
        success: false,
        message: error.message,
        fieldErrors: error.fieldErrors,
      };
    }
    return { success: false, message: "Failed to save review." };
  }
}

export async function deleteReviewAction(
  reviewId: string,
): Promise<ActionResult> {
  const session = await getSession();
  if (!session) {
    return { success: false, message: "Authentication required." };
  }

  try {
    const { productId, slug } = await deleteReviewAuthorized(reviewId, session);
    revalidateReviewCaches(productId, slug);
    return {
      success: true,
      message: "Review deleted.",
    };
  } catch (error) {
    if (error instanceof ServiceError) {
      return { success: false, message: error.message };
    }
    return { success: false, message: "Failed to delete review." };
  }
}
