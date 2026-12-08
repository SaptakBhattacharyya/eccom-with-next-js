import { z } from "zod";

export const ORDER_STATUS_VALUES = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

export const orderStatusUpdateSchema = z.object({
  status: z.enum(ORDER_STATUS_VALUES),
  note: z.string().trim().max(300, "Reason cannot exceed 300 characters.").optional(),
});

export const orderReasonSchema = z
  .string()
  .trim()
  .min(3, "Please provide a short reason (at least 3 characters).")
  .max(300, "Reason cannot exceed 300 characters.");

export const orderUserActionSchema = z.object({
  orderId: z.string().trim().min(1, "Order ID is required."),
  note: orderReasonSchema,
});

export const cartItemPayloadSchema = z.object({
  productId: z.string().trim().min(1),
  variant: z.string().trim().optional(),
  quantity: z.number().int().min(1).max(99),
});

export const cartSyncPayloadSchema = z.object({
  items: z.array(cartItemPayloadSchema),
});
