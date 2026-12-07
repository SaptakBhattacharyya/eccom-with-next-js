import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { serializeProduct, serializeUser } from "@/lib/serializers";
import {
  getOrderByIdAuthorized,
  getOrdersForUser,
} from "@/lib/services/order.service";
import { ProductModel, UserModel } from "@/models";
import type { OrderSummary, Product, SessionUser, UserProfile } from "@/types";

export async function getUserOrders(
  userId: string,
  filterKey?: string,
): Promise<OrderSummary[]> {
  return getOrdersForUser(userId, filterKey);
}

export async function getOrderByIdForUser(
  orderId: string,
  actor: SessionUser,
): Promise<OrderSummary | null> {
  try {
    return await getOrderByIdAuthorized(orderId, actor);
  } catch {
    return null;
  }
}

export async function getUserProfile(
  userId: string,
): Promise<UserProfile | null> {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return null;
  }
  await connectToDatabase();
  const doc = await UserModel.findById(userId).lean();
  return doc ? serializeUser(doc) : null;
}

export async function getUserWishlistProducts(
  userId: string,
): Promise<Product[]> {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return [];
  }
  await connectToDatabase();
  const user = await UserModel.findById(userId, { wishlist: 1 }).lean();
  if (!user || !user.wishlist || user.wishlist.length === 0) {
    return [];
  }
  const products = await ProductModel.find({
    _id: { $in: user.wishlist },
    isActive: true,
  }).lean();
  return products.map(serializeProduct);
}
