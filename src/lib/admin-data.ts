import { connectToDatabase } from "@/lib/mongodb";
import { serializeUser } from "@/lib/serializers";
import {
  getAllOrdersAdmin,
  getOrdersForAdmin,
} from "@/lib/services/order.service";
import {
  getAllProductsAdmin,
  listProductsAdmin,
} from "@/lib/services/product.service";
import { getAllReviewsAdmin } from "@/lib/services/review.service";
import { getAdminDashboardStats } from "@/lib/services/stats.service";
import { OrderModel, UserModel } from "@/models";
import type {
  AdminMetrics,
  OrderSummary,
  PaginatedOrdersResult,
  PaginatedProductsResult,
  Product,
  ReviewItem,
  UserProfile,
} from "@/types";

export async function getAdminMetrics(): Promise<AdminMetrics> {
  return getAdminDashboardStats();
}

export async function getAdminProducts(): Promise<Product[]> {
  return getAllProductsAdmin();
}

export async function getAdminProductsPage(params: {
  search?: string;
  category?: string;
  page?: number;
  limit?: number;
}): Promise<PaginatedProductsResult> {
  return listProductsAdmin(params);
}

export async function getAdminOrders(): Promise<OrderSummary[]> {
  return getAllOrdersAdmin();
}

export async function getAdminOrdersPage(params: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}): Promise<PaginatedOrdersResult> {
  return getOrdersForAdmin(params);
}

export async function getAdminUsers(): Promise<UserProfile[]> {
  await connectToDatabase();
  const [docs, orderCounts] = await Promise.all([
    UserModel.find({}).sort({ createdAt: -1 }).lean(),
    OrderModel.aggregate<{ _id: unknown; count: number }>([
      { $group: { _id: "$user", count: { $sum: 1 } } },
    ]),
  ]);

  const countByUserId = new Map(
    orderCounts.map((row) => [String(row._id), row.count]),
  );

  return docs.map((doc) => {
    const serialized = serializeUser(doc);
    return {
      ...serialized,
      orderCount: countByUserId.get(serialized.id) ?? 0,
    };
  });
}

export async function getAdminReviews(): Promise<
  Array<ReviewItem & { productName?: string }>
> {
  return getAllReviewsAdmin();
}
