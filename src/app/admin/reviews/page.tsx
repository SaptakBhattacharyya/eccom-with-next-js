import { Suspense } from "react";
import { AdminReviewDeleteButton } from "@/components/admin/AdminReviewDeleteButton";
import { getAdminReviews } from "@/lib/admin-data";
import { requireAdmin } from "@/lib/auth";
import AdminLoading from "../loading";

async function AdminReviewsContent() {
  await requireAdmin();
  const reviews = await getAdminReviews();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Reviews ({reviews.length})
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Moderate customer reviews across products.
        </p>
      </div>

      {reviews.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-sm text-slate-400">
          No customer reviews submitted yet.
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((review) => (
            <div
              key={review.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <p className="text-xs font-semibold text-indigo-400">
                  {review.productName}
                </p>
                <p className="text-sm font-semibold text-white">
                  {review.userName} &bull;{" "}
                  <span className="text-amber-400">
                    {"★".repeat(review.rating)}
                  </span>
                </p>
                <p className="text-sm text-slate-300">{review.comment}</p>
              </div>
              <AdminReviewDeleteButton reviewId={review.id} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminReviewsPage() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AdminReviewsContent />
    </Suspense>
  );
}
