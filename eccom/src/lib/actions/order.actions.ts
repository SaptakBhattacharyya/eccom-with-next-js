"use server";

import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import {
  revalidateOrderCaches,
  revalidateProductCaches,
} from "@/lib/revalidation";
import { ServiceError } from "@/lib/services/errors";
import {
  cancelOrderByUser,
  placeOrderFromDbCart,
  requestReturnByUser,
  updateOrderStatusAdmin,
} from "@/lib/services/order.service";
import {
  checkoutAddressSchema,
  type CheckoutAddressInput,
} from "@/lib/validations/checkout.schema";
import { formatZodFieldErrors } from "@/lib/validations/helpers";
import {
  orderStatusUpdateSchema,
  orderUserActionSchema,
} from "@/lib/validations/order.schema";
import type { ActionResult, OrderStatus, OrderSummary } from "@/types";

export async function placeOrderAction(
  addressInput: CheckoutAddressInput,
): Promise<ActionResult> {
  const session = await getSession();
  if (!session) {
    redirect("/login?callbackUrl=/checkout");
  }

  const parsed = checkoutAddressSchema.safeParse(addressInput);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the highlighted shipping address errors.",
      fieldErrors: formatZodFieldErrors(parsed.error),
    };
  }

  let createdOrderId: string;
  try {
    const order = await placeOrderFromDbCart(session, parsed.data);
    createdOrderId = order.id;
    revalidateOrderCaches(order.id);
    revalidateProductCaches();
  } catch (error) {
    if (error instanceof ServiceError) {
      return {
        success: false,
        message: error.message,
        fieldErrors: error.fieldErrors,
      };
    }
    return {
      success: false,
      message: "Unable to place order right now. Please try again.",
    };
  }

  redirect(`/orders/${createdOrderId}/success`);
}

export async function cancelOrderAction(
  _prevState: ActionResult<OrderSummary>,
  formData: FormData,
): Promise<ActionResult<OrderSummary>> {
  const session = await getSession();
  if (!session) {
    return { success: false, message: "Authentication required." };
  }

  const parsed = orderUserActionSchema.safeParse({
    orderId: String(formData.get("orderId") ?? ""),
    note: String(formData.get("note") ?? ""),
  });
  if (!parsed.success) {
    return {
      success: false,
      message: "Please enter a short reason for cancelling.",
      fieldErrors: formatZodFieldErrors(parsed.error),
    };
  }

  try {
    const updated = await cancelOrderByUser(
      parsed.data.orderId,
      session,
      parsed.data.note,
    );
    revalidateOrderCaches(updated.id);
    revalidateProductCaches();
    return {
      success: true,
      message: "Order cancelled and stock restored.",
      data: updated,
    };
  } catch (error) {
    if (error instanceof ServiceError) {
      return {
        success: false,
        message: error.message,
        fieldErrors: error.fieldErrors,
      };
    }
    return { success: false, message: "Unable to cancel order." };
  }
}

export async function requestReturnAction(
  _prevState: ActionResult<OrderSummary>,
  formData: FormData,
): Promise<ActionResult<OrderSummary>> {
  const session = await getSession();
  if (!session) {
    return { success: false, message: "Authentication required." };
  }

  const parsed = orderUserActionSchema.safeParse({
    orderId: String(formData.get("orderId") ?? ""),
    note: String(formData.get("note") ?? ""),
  });
  if (!parsed.success) {
    return {
      success: false,
      message: "Please enter a short reason for your return request.",
      fieldErrors: formatZodFieldErrors(parsed.error),
    };
  }

  try {
    const updated = await requestReturnByUser(
      parsed.data.orderId,
      session,
      parsed.data.note,
    );
    revalidateOrderCaches(updated.id);
    return {
      success: true,
      message: "Return request submitted.",
      data: updated,
    };
  } catch (error) {
    if (error instanceof ServiceError) {
      return {
        success: false,
        message: error.message,
        fieldErrors: error.fieldErrors,
      };
    }
    return { success: false, message: "Unable to request return." };
  }
}

export async function updateOrderStatusAction(
  orderId: string,
  status: OrderStatus,
  note?: string,
): Promise<ActionResult<OrderSummary>> {
  const session = await getSession();
  if (!session) {
    return { success: false, message: "Authentication required." };
  }
  if (session.role !== "ADMIN") {
    return { success: false, message: "Admin privileges required." };
  }

  const parsed = orderStatusUpdateSchema.safeParse({ status, note });
  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid order status update.",
      fieldErrors: formatZodFieldErrors(parsed.error),
    };
  }

  try {
    const updated = await updateOrderStatusAdmin(
      orderId,
      session,
      parsed.data.status,
      parsed.data.note,
    );
    revalidateOrderCaches(updated.id);
    if (
      updated.status === "CANCELLED" ||
      updated.status === "REJECTED" ||
      updated.status === "RETURNED"
    ) {
      revalidateProductCaches();
    }
    return {
      success: true,
      message: `Order updated to ${updated.status}.`,
      data: updated,
    };
  } catch (error) {
    if (error instanceof ServiceError) {
      return {
        success: false,
        message: error.message,
        fieldErrors: error.fieldErrors,
      };
    }
    return { success: false, message: "Failed to update order status." };
  }
}
