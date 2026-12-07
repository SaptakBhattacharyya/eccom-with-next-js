import crypto from "node:crypto";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { canTransitionOrderStatus } from "@/lib/order-status";
import { serializeOrder } from "@/lib/serializers";
import type { CheckoutAddressInput } from "@/lib/validations/checkout.schema";
import {
  CartModel,
  OrderModel,
  ProductModel,
  RevenueEntryModel,
  UserModel,
} from "@/models";
import type {
  OrderStatus,
  OrderSummary,
  PaginatedOrdersResult,
  SessionUser,
} from "@/types";
import { ServiceError } from "./errors";

export function calculateShippingFee(subtotal: number): number {
  if (subtotal <= 0 || subtotal >= 200) {
    return 0;
  }
  return 12;
}

function escapeRegExp(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function generateOrderNumber(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `ECC-${datePart}-${suffix}`;
}

export async function placeOrderFromDbCart(
  actor: SessionUser,
  address: CheckoutAddressInput,
): Promise<OrderSummary> {
  if (!mongoose.Types.ObjectId.isValid(actor.id)) {
    throw new ServiceError(401, "Authentication required.");
  }

  await connectToDatabase();
  const userObjectId = new mongoose.Types.ObjectId(actor.id);

  const cartDoc = await CartModel.findOne({ user: userObjectId }).lean();
  if (!cartDoc || cartDoc.items.length === 0) {
    throw new ServiceError(400, "Your shopping cart is empty.");
  }

  const decremented: Array<{ productId: mongoose.Types.ObjectId; qty: number }> = [];
  const orderItems: Array<{
    product: mongoose.Types.ObjectId;
    name: string;
    image: string;
    price: number;
    variant: string;
    quantity: number;
  }> = [];

  try {
    let subtotal = 0;

    for (const line of cartDoc.items) {
      const qty = Math.max(1, Math.floor(line.quantity));
      const updatedProduct = await ProductModel.findOneAndUpdate(
        { _id: line.product, isActive: true, stock: { $gte: qty } },
        { $inc: { stock: -qty } },
        { returnDocument: "after" },
      );

      if (!updatedProduct) {
        const existing = await ProductModel.findById(line.product).lean();
        if (!existing || !existing.isActive) {
          throw new ServiceError(
            409,
            "One of the items in your cart is no longer available.",
          );
        }
        throw new ServiceError(
          409,
          `Insufficient stock for ${existing.name} (available: ${existing.stock}).`,
        );
      }

      decremented.push({ productId: updatedProduct._id, qty });

      orderItems.push({
        product: updatedProduct._id,
        name: updatedProduct.name,
        image: updatedProduct.images[0] ?? "/images/products/mobile.svg",
        price: updatedProduct.price,
        variant: line.variant ?? "",
        quantity: qty,
      });

      subtotal += updatedProduct.price * qty;
    }

    const shippingFee = calculateShippingFee(subtotal);
    const total = Number((subtotal + shippingFee).toFixed(2));

    const createdOrder = await OrderModel.create({
      orderNumber: generateOrderNumber(),
      user: userObjectId,
      items: orderItems,
      shippingAddress: {
        fullName: address.fullName.trim(),
        phone: address.phone.trim(),
        addressLine: address.addressLine.trim(),
        city: address.city.trim(),
        state: address.state.trim(),
        pincode: address.pincode.trim(),
      },
      subtotal,
      shippingFee,
      total,
      currency: "USD",
      paymentMethod: "COD",
      status: "PENDING",
      statusHistory: [
        {
          status: "PENDING",
          changedBy: userObjectId,
          role: actor.role,
          note: "Order placed (Cash on Delivery).",
          changedAt: new Date(),
        },
      ],
    });

    await CartModel.updateOne(
      { user: userObjectId },
      { $set: { items: [] } },
    );

    const populated = await OrderModel.findById(createdOrder._id)
      .populate("user", "name email")
      .lean();

    if (!populated) {
      throw new ServiceError(500, "Order created but could not be reloaded.");
    }

    return serializeOrder(populated);
  } catch (error) {
    for (const rollback of decremented) {
      await ProductModel.updateOne(
        { _id: rollback.productId },
        { $inc: { stock: rollback.qty } },
      );
    }
    throw error;
  }
}

export async function getOrdersForUser(
  userId: string,
  filterKey?: string,
): Promise<OrderSummary[]> {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return [];
  }
  await connectToDatabase();

  const filter: Record<string, unknown> = {
    user: new mongoose.Types.ObjectId(userId),
  };

  if (filterKey === "active") {
    filter.status = { $in: ["PENDING", "CONFIRMED", "SHIPPED"] };
  } else if (filterKey === "delivered") {
    filter.status = "DELIVERED";
  } else if (filterKey === "cancelled") {
    filter.status = { $in: ["CANCELLED", "REJECTED"] };
  } else if (filterKey === "returns") {
    filter.status = {
      $in: ["RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED"],
    };
  }

  const docs = await OrderModel.find(filter)
    .populate("user", "name email")
    .sort({ createdAt: -1 })
    .lean();

  return docs.map(serializeOrder);
}

export async function getOrdersForAdmin(params: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
} = {}): Promise<PaginatedOrdersResult> {
  await connectToDatabase();

  const filter: Record<string, unknown> = {};
  if (params.status && params.status !== "ALL") {
    filter.status = params.status;
  }

  if (params.search?.trim()) {
    const q = params.search.trim();
    const regex = new RegExp(escapeRegExp(q), "i");
    const matchedUsers = await UserModel.find(
      { $or: [{ email: regex }, { name: regex }] },
      { _id: 1 },
    ).lean();
    const userIds = matchedUsers.map((u) => u._id);

    filter.$or = [
      { orderNumber: regex },
      ...(userIds.length > 0 ? [{ user: { $in: userIds } }] : []),
    ];
  }

  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(50, Math.max(1, params.limit ?? 10));
  const total = await OrderModel.countDocuments(filter);
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);

  const docs = await OrderModel.find(filter)
    .populate("user", "name email")
    .sort({ createdAt: -1 })
    .skip((safePage - 1) * limit)
    .limit(limit)
    .lean();

  return {
    orders: docs.map(serializeOrder),
    total,
    page: safePage,
    limit,
    totalPages,
  };
}

export async function getAllOrdersAdmin(): Promise<OrderSummary[]> {
  await connectToDatabase();
  const docs = await OrderModel.find({})
    .populate("user", "name email")
    .sort({ createdAt: -1 })
    .lean();

  return docs.map(serializeOrder);
}

export async function getOrderByIdAuthorized(
  orderId: string,
  actor: SessionUser,
): Promise<OrderSummary> {
  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    throw new ServiceError(404, "Order not found.");
  }

  await connectToDatabase();
  const doc = await OrderModel.findById(orderId)
    .populate("user", "name email")
    .lean();

  if (!doc) {
    throw new ServiceError(404, "Order not found.");
  }

  const serialized = serializeOrder(doc);
  if (actor.role !== "ADMIN" && serialized.userId !== actor.id) {
    throw new ServiceError(403, "You do not have permission to view this order.");
  }

  return serialized;
}

/**
 * Unified atomic transition function used by both User and Admin order actions.
 */
export async function transitionOrderStatus(params: {
  orderId: string;
  actor: SessionUser;
  nextStatus: OrderStatus;
  note?: string;
}): Promise<OrderSummary> {
  const { orderId, actor, nextStatus, note } = params;

  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    throw new ServiceError(404, "Order not found.");
  }

  await connectToDatabase();
  const currentOrder = await OrderModel.findById(orderId).lean();
  if (!currentOrder) {
    throw new ServiceError(404, "Order not found.");
  }

  if (
    actor.role !== "ADMIN" &&
    currentOrder.user.toString() !== actor.id
  ) {
    throw new ServiceError(403, "You can only update your own orders.");
  }

  const currentStatus = currentOrder.status as OrderStatus;
  const check = canTransitionOrderStatus(
    currentStatus,
    nextStatus,
    actor.role,
    currentOrder.deliveredAt ?? null,
  );

  if (!check.allowed) {
    throw new ServiceError(409, check.reason ?? "Invalid order status transition.");
  }

  const trimmedNote = note?.trim() ?? "";
  if (check.requiresReason && trimmedNote.length < 3) {
    throw new ServiceError(
      400,
      `A short reason (at least 3 characters) is required when changing status to ${nextStatus}.`,
      { note: ["Please provide a reason (at least 3 characters)."] },
    );
  }

  const setFields: Record<string, unknown> = { status: nextStatus };
  if (nextStatus === "DELIVERED" && !currentOrder.deliveredAt) {
    setFields.deliveredAt = new Date();
  }

  // Atomic conditional update prevents race conditions
  const updated = await OrderModel.findOneAndUpdate(
    { _id: currentOrder._id, status: currentStatus },
    {
      $set: setFields,
      $push: {
        statusHistory: {
          status: nextStatus,
          changedBy: new mongoose.Types.ObjectId(actor.id),
          role: actor.role,
          note: trimmedNote || `Status changed to ${nextStatus}.`,
          changedAt: new Date(),
        },
      },
    },
    { returnDocument: "after" },
  )
    .populate("user", "name email")
    .lean();

  if (!updated) {
    throw new ServiceError(
      409,
      "Order status changed concurrently. Please refresh and try again.",
    );
  }

  // Stock restoration rules
  if (
    nextStatus === "CANCELLED" ||
    nextStatus === "REJECTED" ||
    nextStatus === "RETURNED"
  ) {
    for (const item of updated.items) {
      await ProductModel.updateOne(
        { _id: item.product },
        { $inc: { stock: item.quantity } },
      );
    }
  }

  // Revenue ledger rules (COD: SALE recorded on DELIVERED, REFUND recorded on RETURNED)
  if (nextStatus === "DELIVERED") {
    const existingSale = await RevenueEntryModel.exists({
      order: updated._id,
      type: "SALE",
    });
    if (!existingSale) {
      await RevenueEntryModel.create({
        order: updated._id,
        type: "SALE",
        amount: updated.total,
      });
    }
  }

  if (nextStatus === "RETURNED") {
    const existingRefund = await RevenueEntryModel.exists({
      order: updated._id,
      type: "REFUND",
    });
    if (!existingRefund) {
      await RevenueEntryModel.create({
        order: updated._id,
        type: "REFUND",
        amount: -Math.abs(updated.total),
      });
    }
  }

  return serializeOrder(updated);
}

export async function cancelOrderByUser(
  orderId: string,
  actor: SessionUser,
  note: string,
): Promise<OrderSummary> {
  return transitionOrderStatus({
    orderId,
    actor,
    nextStatus: "CANCELLED",
    note,
  });
}

export async function requestReturnByUser(
  orderId: string,
  actor: SessionUser,
  note: string,
): Promise<OrderSummary> {
  return transitionOrderStatus({
    orderId,
    actor,
    nextStatus: "RETURN_REQUESTED",
    note,
  });
}

export async function updateOrderStatusAdmin(
  orderId: string,
  admin: SessionUser,
  nextStatus: OrderStatus,
  note?: string,
): Promise<OrderSummary> {
  if (admin.role !== "ADMIN") {
    throw new ServiceError(403, "Admin privileges required.");
  }
  return transitionOrderStatus({
    orderId,
    actor: admin,
    nextStatus,
    note,
  });
}
