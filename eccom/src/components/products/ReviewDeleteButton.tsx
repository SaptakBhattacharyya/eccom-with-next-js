"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { deleteReviewAction } from "@/lib/actions/review.actions";

interface ReviewDeleteButtonProps {
  reviewId: string;
}

export function ReviewDeleteButton({ reviewId }: ReviewDeleteButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteReviewAction(reviewId);
      if (result.success) {
        router.refresh();
      }
    });
  }

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={handleDelete}
      className="text-xs font-semibold text-rose-600 hover:underline disabled:opacity-50 dark:text-rose-400"
    >
      {isPending ? "Deleting..." : "Delete"}
    </button>
  );
}
