"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import {
  cancelOrderAction,
  requestReturnAction,
} from "@/lib/actions/order.actions";
import { getAllowedTransitions } from "@/lib/order-status";
import type { ActionResult, OrderStatus, OrderSummary } from "@/types";

interface OrderUserActionsProps {
  orderId: string;
  status: OrderStatus;
  deliveredAt?: string;
}

const initialState: ActionResult<OrderSummary> = {
  success: false,
  message: "",
};

function ConfirmSubmitButton({
  label,
  pendingLabel,
  danger,
}: {
  label: string;
  pendingLabel: string;
  danger?: boolean;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={
        danger
          ? "rounded-full bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500 disabled:opacity-50"
          : "rounded-full bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-500 disabled:opacity-50"
      }
    >
      {pending ? pendingLabel : label}
    </button>
  );
}

export function OrderUserActions({
  orderId,
  status,
  deliveredAt,
}: OrderUserActionsProps) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [note, setNote] = useState("");
  const [cancelState, cancelFormAction] = useActionState(
    cancelOrderAction,
    initialState,
  );
  const [returnState, returnFormAction] = useActionState(
    requestReturnAction,
    initialState,
  );

  const allowed = getAllowedTransitions(status, "USER", deliveredAt);
  const canCancel = allowed.some((r) => r.to === "CANCELLED");
  const canReturn = allowed.some((r) => r.to === "RETURN_REQUESTED");

  useEffect(() => {
    if (cancelState.success || returnState.success) {
      router.refresh();
    }
  }, [cancelState.success, returnState.success, router]);

  if (!canCancel && !canReturn) {
    return null;
  }

  const activeState = canCancel ? cancelState : returnState;

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/60">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          {canCancel ? "Cancel Order" : "Request Return"}
        </h3>
        {!confirming && (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className={
              canCancel
                ? "rounded-full bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500"
                : "rounded-full bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-500"
            }
          >
            {canCancel ? "Cancel Order" : "Request Return"}
          </button>
        )}
      </div>

      {!confirming ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {canCancel
            ? "You can cancel this order before it ships."
            : "Eligible for return within 7 days of delivery."}
        </p>
      ) : (
        <form
          action={canCancel ? cancelFormAction : returnFormAction}
          className="space-y-3 border-t border-slate-100 pt-3 dark:border-slate-800"
        >
          <input type="hidden" name="orderId" value={orderId} />
          <div>
            <label
              htmlFor="order-action-note"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Reason (required)
            </label>
            <textarea
              id="order-action-note"
              name="note"
              required
              minLength={3}
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              aria-invalid={Boolean(activeState.fieldErrors?.note)}
              aria-describedby={
                activeState.fieldErrors?.note
                  ? "order-action-note-error"
                  : undefined
              }
              placeholder={
                canCancel
                  ? "Explain why you are cancelling this order..."
                  : "Describe the issue or reason for returning..."
              }
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
            {activeState.fieldErrors?.note && (
              <p
                id="order-action-note-error"
                role="alert"
                className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {activeState.fieldErrors.note[0]}
              </p>
            )}
          </div>

          {activeState.message && (
            <p
              role="alert"
              className={
                activeState.success
                  ? "text-xs font-medium text-emerald-600 dark:text-emerald-400"
                  : "text-xs font-medium text-rose-600 dark:text-rose-400"
              }
            >
              {activeState.message}
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            {canCancel ? (
              <ConfirmSubmitButton
                label="Confirm Cancellation"
                pendingLabel="Cancelling..."
                danger
              />
            ) : (
              <ConfirmSubmitButton
                label="Confirm Return Request"
                pendingLabel="Submitting..."
              />
            )}
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="rounded-full border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
            >
              Keep Order
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
