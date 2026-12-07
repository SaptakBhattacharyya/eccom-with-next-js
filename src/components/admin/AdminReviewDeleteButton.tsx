"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { deleteReviewAction } from "@/lib/actions/review.actions";

interface AdminReviewDeleteButtonProps {
  reviewId: string;
}

export function AdminReviewDeleteButton({
  reviewId,
}: AdminReviewDeleteButtonProps) {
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
      className="rounded-lg bg-rose-600/20 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-600/30 disabled:opacity-50"
    >
      {isPending ? "Removing..." : "Delete"}
    </button>
  );
}
