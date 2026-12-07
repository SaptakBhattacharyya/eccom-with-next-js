"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { upsertReviewAction } from "@/lib/actions/review.actions";
import type { ActionResult, ReviewItem } from "@/types";

interface ReviewFormProps {
  productId: string;
  isAuthenticated: boolean;
  canReview: boolean;
  existingReview?: ReviewItem;
}

const initialState: ActionResult<ReviewItem> = {
  success: false,
  message: "",
};

function ReviewSubmitButton({ isEditing }: { isEditing: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-full bg-slate-900 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-600 disabled:opacity-50 dark:bg-emerald-500 dark:text-slate-950"
    >
      {pending
        ? "Saving..."
        : isEditing
          ? "Update My Review"
          : "Submit Review"}
    </button>
  );
}

export function ReviewForm({
  productId,
  isAuthenticated,
  canReview,
  existingReview,
}: ReviewFormProps) {
  const router = useRouter();
  const [state, formAction] = useActionState(upsertReviewAction, initialState);
  const [rating, setRating] = useState(existingReview?.rating ?? 5);
  const [comment, setComment] = useState(existingReview?.comment ?? "");

  useEffect(() => {
    if (state.success) {
      router.refresh();
    }
  }, [state.success, router]);

  if (!isAuthenticated) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-slate-900/60">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Write a Review
        </h3>
        <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
          Sign in with an account that has a delivered order for this product to
          leave a verified review.
        </p>
        <Link
          href={`/login?callbackUrl=${encodeURIComponent(`/products/${productId}`)}`}
          className="mt-4 inline-flex rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white dark:bg-emerald-500 dark:text-slate-950"
        >
          Sign in to Review
        </Link>
      </div>
    );
  }

  if (!canReview && !existingReview) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-slate-900/60">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Verified Purchase Required
        </h3>
        <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          Only customers with a <span className="font-semibold">DELIVERED</span>{" "}
          order containing this product can submit a review.
        </p>
      </div>
    );
  }

  return (
    <form
      action={formAction}
      className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-slate-900/60"
    >
      <input type="hidden" name="productId" value={productId} />

      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          {existingReview ? "Edit Your Verified Review" : "Write a Review"}
        </h3>
        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
          Verified Buyer
        </span>
      </div>

      <div>
        <label
          htmlFor="review-rating"
          className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
        >
          Rating
        </label>
        <select
          id="review-rating"
          name="rating"
          value={rating}
          onChange={(e) => setRating(Number(e.target.value))}
          aria-invalid={Boolean(state.fieldErrors?.rating)}
          aria-describedby={
            state.fieldErrors?.rating ? "review-rating-error" : undefined
          }
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
        >
          <option value={5}>5 &mdash; Excellent</option>
          <option value={4}>4 &mdash; Very Good</option>
          <option value={3}>3 &mdash; Average</option>
          <option value={2}>2 &mdash; Fair</option>
          <option value={1}>1 &mdash; Poor</option>
        </select>
        {state.fieldErrors?.rating && (
          <p
            id="review-rating-error"
            role="alert"
            className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
          >
            {state.fieldErrors.rating[0]}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="review-comment"
          className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
        >
          Your feedback
        </label>
        <textarea
          id="review-comment"
          name="comment"
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          aria-invalid={Boolean(state.fieldErrors?.comment)}
          aria-describedby={
            state.fieldErrors?.comment ? "review-comment-error" : undefined
          }
          placeholder="Share how this product fits into your setup..."
          className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
        />
        {state.fieldErrors?.comment && (
          <p
            id="review-comment-error"
            role="alert"
            className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
          >
            {state.fieldErrors.comment[0]}
          </p>
        )}
      </div>

      {state.message && (
        <p
          role="alert"
          className={
            state.success
              ? "text-xs font-medium text-emerald-600 dark:text-emerald-400"
              : "text-xs font-medium text-rose-600 dark:text-rose-400"
          }
        >
          {state.message}
        </p>
      )}

      <ReviewSubmitButton isEditing={Boolean(existingReview)} />
    </form>
  );
}
