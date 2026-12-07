"use server";

import { getSession } from "@/lib/auth";
import {
  mergeUserCart,
  replaceUserCart,
  type RawCartLineInput,
} from "@/lib/services/cart.service";
import { ServiceError } from "@/lib/services/errors";
import { cartSyncPayloadSchema } from "@/lib/validations/order.schema";
import type { ActionResult, CartItem } from "@/types";

export async function syncCartOnLoginAction(
  guestItems: RawCartLineInput[],
): Promise<ActionResult<CartItem[]>> {
  const session = await getSession();
  if (!session) {
    return { success: false, message: "Authentication required." };
  }

  const parsed = cartSyncPayloadSchema.safeParse({ items: guestItems });
  if (!parsed.success) {
    return { success: false, message: "Invalid cart items payload." };
  }

  try {
    const merged = await mergeUserCart(session.id, parsed.data.items);
    return {
      success: true,
      message: "Cart synchronized.",
      data: merged,
    };
  } catch (error) {
    if (error instanceof ServiceError) {
      return { success: false, message: error.message };
    }
    return { success: false, message: "Failed to sync cart." };
  }
}

export async function saveCartAction(
  items: RawCartLineInput[],
): Promise<ActionResult<CartItem[]>> {
  const session = await getSession();
  if (!session) {
    return { success: false, message: "Authentication required." };
  }

  const parsed = cartSyncPayloadSchema.safeParse({ items });
  if (!parsed.success) {
    return { success: false, message: "Invalid cart items payload." };
  }

  try {
    const saved = await replaceUserCart(session.id, parsed.data.items);
    return {
      success: true,
      message: "Cart saved.",
      data: saved,
    };
  } catch (error) {
    if (error instanceof ServiceError) {
      return { success: false, message: error.message };
    }
    return { success: false, message: "Failed to save cart." };
  }
}
