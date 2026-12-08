"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { updateOrderStatusAction } from "@/lib/actions/order.actions";
import {
  getAllowedTransitions,
  type StatusTransitionRule,
} from "@/lib/order-status";
import type { OrderStatus } from "@/types";

interface AdminOrderTransitionActionsProps {
  orderId: string;
  currentStatus: OrderStatus;
}

export function AdminOrderTransitionActions({
  orderId,
  currentStatus,
}: AdminOrderTransitionActionsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [activeRule, setActiveRule] = useState<StatusTransitionRule | null>(
    null,
  );
  const [reason, setReason] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);

  const allowedRules = getAllowedTransitions(currentStatus, "ADMIN");

  function executeTransition(rule: StatusTransitionRule, noteText?: string) {
    setFeedback(null);
    startTransition(async () => {
      const result = await updateOrderStatusAction(
        orderId,
        rule.to,
        noteText,
      );
      if (!result.success) {
        setFeedback({ type: "error", message: result.message });
        return;
      }
      setActiveRule(null);
      setReason("");
      setFeedback({ type: "success", message: result.message });
      router.refresh();
    });
  }

  function handleRuleClick(rule: StatusTransitionRule) {
    setFeedback(null);
    if (
      rule.requiresReason ||
      rule.to === "RETURNED" ||
      rule.to === "REJECTED" ||
      rule.to === "CANCELLED" ||
      rule.to === "RETURN_REJECTED"
    ) {
      setActiveRule(rule);
      setReason("");
      return;
    }
    executeTransition(rule);
  }

  return (
    <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
        Allowed Order Actions
      </h2>

      {allowedRules.length === 0 ? (
        <p className="text-sm text-slate-400">
          This order is in a terminal status ({currentStatus}) and cannot be
          changed further.
        </p>
      ) : (
        <div className="flex flex-wrap gap-2.5">
          {allowedRules.map((rule) => {
            const isDanger =
              rule.to === "REJECTED" ||
              rule.to === "CANCELLED" ||
              rule.to === "RETURN_REJECTED";
            const isPositive =
              rule.to === "CONFIRMED" ||
              rule.to === "DELIVERED" ||
              rule.to === "RETURNED";
            return (
              <button
                key={rule.to}
                type="button"
                disabled={isPending}
                onClick={() => handleRuleClick(rule)}
                className={
                  isDanger
                    ? "rounded-full bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500 disabled:opacity-50"
                    : isPositive
                      ? "rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                      : "rounded-full bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                }
              >
                {rule.label}
              </button>
            );
          })}
        </div>
      )}

      {activeRule && (
        <div className="space-y-3 rounded-xl border border-slate-700 bg-slate-950 p-4">
          <p className="text-xs font-semibold text-white">
            Confirm: {activeRule.label} ({currentStatus} &rarr; {activeRule.to})
          </p>
          <div>
            <label
              htmlFor="admin-transition-reason"
              className="mb-1 block text-xs text-slate-300"
            >
              Reason / Note {activeRule.requiresReason ? "(required)" : "(optional)"}
            </label>
            <textarea
              id="admin-transition-reason"
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter reason for audit log..."
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={isPending}
              onClick={() => executeTransition(activeRule, reason)}
              className="rounded-full bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              {isPending ? "Updating..." : `Confirm ${activeRule.label}`}
            </button>
            <button
              type="button"
              onClick={() => setActiveRule(null)}
              className="rounded-full border border-slate-700 px-4 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {feedback && (
        <p
          role="alert"
          className={
            feedback.type === "error"
              ? "text-xs font-medium text-rose-400"
              : "text-xs font-medium text-emerald-400"
          }
        >
          {feedback.message}
        </p>
      )}
    </div>
  );
}
