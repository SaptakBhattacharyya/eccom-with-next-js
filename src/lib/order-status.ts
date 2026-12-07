import type { OrderStatus, UserRole } from "@/types";

export const ORDER_STATUS_LIST: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
];

export const TERMINAL_ORDER_STATUSES: ReadonlySet<OrderStatus> = new Set([
  "CANCELLED",
  "REJECTED",
  "RETURNED",
  "RETURN_REJECTED",
]);

export const REASON_REQUIRED_STATUSES: ReadonlySet<OrderStatus> = new Set([
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURN_REJECTED",
]);

export const RETURN_WINDOW_DAYS = 7;

export interface StatusTransitionRule {
  to: OrderStatus;
  allowedRoles: readonly UserRole[];
  requiresReason: boolean;
  label: string;
}

/**
 * Single source of truth for the Order Status state machine.
 * Used on both the server (order.service.ts) and UI (admin & customer controls).
 */
export const ORDER_TRANSITIONS: Record<
  OrderStatus,
  readonly StatusTransitionRule[]
> = {
  PENDING: [
    {
      to: "CONFIRMED",
      allowedRoles: ["ADMIN"],
      requiresReason: false,
      label: "Confirm Order",
    },
    {
      to: "REJECTED",
      allowedRoles: ["ADMIN"],
      requiresReason: true,
      label: "Reject Order",
    },
    {
      to: "CANCELLED",
      allowedRoles: ["USER", "ADMIN"],
      requiresReason: true,
      label: "Cancel Order",
    },
  ],
  CONFIRMED: [
    {
      to: "SHIPPED",
      allowedRoles: ["ADMIN"],
      requiresReason: false,
      label: "Mark Shipped",
    },
    {
      to: "REJECTED",
      allowedRoles: ["ADMIN"],
      requiresReason: true,
      label: "Reject Order",
    },
    {
      to: "CANCELLED",
      allowedRoles: ["USER", "ADMIN"],
      requiresReason: true,
      label: "Cancel Order",
    },
  ],
  SHIPPED: [
    {
      to: "DELIVERED",
      allowedRoles: ["ADMIN"],
      requiresReason: false,
      label: "Mark Delivered",
    },
  ],
  DELIVERED: [
    {
      to: "RETURN_REQUESTED",
      allowedRoles: ["USER"],
      requiresReason: true,
      label: "Request Return",
    },
  ],
  RETURN_REQUESTED: [
    {
      to: "RETURNED",
      allowedRoles: ["ADMIN"],
      requiresReason: false,
      label: "Approve Return",
    },
    {
      to: "RETURN_REJECTED",
      allowedRoles: ["ADMIN"],
      requiresReason: true,
      label: "Reject Return",
    },
  ],
  CANCELLED: [],
  REJECTED: [],
  RETURNED: [],
  RETURN_REJECTED: [],
};

export function isWithinReturnWindow(
  deliveredAt?: string | Date | null,
  now: Date = new Date(),
): boolean {
  if (!deliveredAt) return false;
  const deliveredDate =
    deliveredAt instanceof Date ? deliveredAt : new Date(deliveredAt);
  if (Number.isNaN(deliveredDate.getTime())) return false;

  const diffMs = now.getTime() - deliveredDate.getTime();
  const windowMs = RETURN_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  return diffMs >= 0 && diffMs <= windowMs;
}

export function getAllowedTransitions(
  currentStatus: OrderStatus,
  role: UserRole,
  deliveredAt?: string | Date | null,
): StatusTransitionRule[] {
  const rules = ORDER_TRANSITIONS[currentStatus] ?? [];
  return rules.filter((rule) => {
    if (!rule.allowedRoles.includes(role)) return false;
    if (rule.to === "RETURN_REQUESTED") {
      return isWithinReturnWindow(deliveredAt);
    }
    return true;
  });
}

export function canTransitionOrderStatus(
  fromStatus: OrderStatus,
  toStatus: OrderStatus,
  role: UserRole,
  deliveredAt?: string | Date | null,
): { allowed: boolean; reason?: string; requiresReason: boolean } {
  const rules = ORDER_TRANSITIONS[fromStatus] ?? [];
  const match = rules.find((r) => r.to === toStatus);

  if (!match) {
    return {
      allowed: false,
      reason: `Cannot transition order from ${fromStatus} to ${toStatus}.`,
      requiresReason: false,
    };
  }

  if (!match.allowedRoles.includes(role)) {
    return {
      allowed: false,
      reason: `Role ${role} is not permitted to transition an order from ${fromStatus} to ${toStatus}.`,
      requiresReason: match.requiresReason,
    };
  }

  if (toStatus === "RETURN_REQUESTED" && !isWithinReturnWindow(deliveredAt)) {
    return {
      allowed: false,
      reason: `Returns can only be requested within ${RETURN_WINDOW_DAYS} days of delivery.`,
      requiresReason: match.requiresReason,
    };
  }

  return {
    allowed: true,
    requiresReason: match.requiresReason,
  };
}

export function getStatusBadgeClasses(status: OrderStatus): string {
  switch (status) {
    case "PENDING":
      return "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300";
    case "CONFIRMED":
      return "bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300";
    case "SHIPPED":
      return "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300";
    case "DELIVERED":
      return "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300";
    case "RETURN_REQUESTED":
      return "bg-orange-50 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300";
    case "RETURNED":
      return "bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300";
    case "CANCELLED":
    case "REJECTED":
    case "RETURN_REJECTED":
      return "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300";
    default:
      return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
  }
}
