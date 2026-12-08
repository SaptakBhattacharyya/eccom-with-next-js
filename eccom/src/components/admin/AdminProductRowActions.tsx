"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteProductAction } from "@/lib/actions/product.actions";

interface AdminProductRowActionsProps {
  productId: string;
  productName: string;
}

export function AdminProductRowActions({
  productId,
  productName,
}: AdminProductRowActionsProps) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleConfirmDelete() {
    setError(null);
    startTransition(async () => {
      const result = await deleteProductAction(productId);
      if (!result.success) {
        setError(result.message);
        return;
      }
      setConfirming(false);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center gap-3">
        <Link
          href={`/admin/products/${productId}/edit`}
          className="text-xs font-semibold text-indigo-400 hover:underline"
        >
          Edit
        </Link>
        {!confirming ? (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="text-xs font-semibold text-rose-400 hover:underline"
          >
            Delete
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isPending}
              aria-label={`Confirm delete ${productName}`}
              onClick={handleConfirmDelete}
              className="rounded bg-rose-600 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-rose-500 disabled:opacity-50"
            >
              {isPending ? "..." : "Confirm"}
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="text-[11px] text-slate-400 hover:text-white"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
      {error && (
        <p role="alert" className="text-[11px] text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
}
