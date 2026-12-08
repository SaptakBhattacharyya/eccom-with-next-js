import { getDashboardDateRanges } from "@/lib/date-ranges";
import { connectToDatabase } from "@/lib/mongodb";
import { serializeProduct } from "@/lib/serializers";
import {
  OrderModel,
  ProductModel,
  RevenueEntryModel,
  ReviewModel,
  UserModel,
} from "@/models";
import type { AdminMetrics } from "@/types";

export async function getAdminDashboardStats(): Promise<AdminMetrics> {
  await connectToDatabase();
  const ranges = getDashboardDateRanges();

  const [
    orderCountsAgg,
    revenueAgg,
    dailyRevenueAgg,
    topProductsAgg,
    lowStockDocs,
    totalProducts,
    totalCustomers,
    totalUsers,
    totalReviews,
  ] = await Promise.all([
    OrderModel.aggregate<{ _id: string; count: number }>([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    RevenueEntryModel.aggregate<{
      today: Array<{ sum: number }>;
      yesterday: Array<{ sum: number }>;
      thisWeek: Array<{ sum: number }>;
      lastWeek: Array<{ sum: number }>;
      thisMonth: Array<{ sum: number }>;
      totals: Array<{ _id: string; sum: number }>;
    }>([
      {
        $facet: {
          today: [
            { $match: { createdAt: { $gte: ranges.todayStart } } },
            { $group: { _id: null, sum: { $sum: "$amount" } } },
          ],
          yesterday: [
            {
              $match: {
                createdAt: {
                  $gte: ranges.yesterdayStart,
                  $lt: ranges.todayStart,
                },
              },
            },
            { $group: { _id: null, sum: { $sum: "$amount" } } },
          ],
          thisWeek: [
            { $match: { createdAt: { $gte: ranges.thisWeekStart } } },
            { $group: { _id: null, sum: { $sum: "$amount" } } },
          ],
          lastWeek: [
            {
              $match: {
                createdAt: {
                  $gte: ranges.lastWeekStart,
                  $lt: ranges.thisWeekStart,
                },
              },
            },
            { $group: { _id: null, sum: { $sum: "$amount" } } },
          ],
          thisMonth: [
            { $match: { createdAt: { $gte: ranges.thisMonthStart } } },
            { $group: { _id: null, sum: { $sum: "$amount" } } },
          ],
          totals: [{ $group: { _id: "$type", sum: { $sum: "$amount" } } }],
        },
      },
    ]),
    RevenueEntryModel.aggregate<{ _id: string; amount: number }>([
      { $match: { createdAt: { $gte: ranges.sevenDaysAgoStart } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          amount: { $sum: "$amount" },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    OrderModel.aggregate<{
      _id: string;
      name: string;
      unitsSold: number;
      revenue: number;
    }>([
      {
        $match: {
          status: { $nin: ["CANCELLED", "REJECTED", "RETURNED"] },
        },
      },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.product",
          name: { $first: "$items.name" },
          unitsSold: { $sum: "$items.quantity" },
          revenue: {
            $sum: { $multiply: ["$items.price", "$items.quantity"] },
          },
        },
      },
      { $sort: { unitsSold: -1, revenue: -1 } },
      { $limit: 5 },
    ]),
    ProductModel.find({ isActive: true, stock: { $lte: 5 } })
      .sort({ stock: 1, name: 1 })
      .limit(8)
      .lean(),
    ProductModel.countDocuments({ isActive: true }),
    UserModel.countDocuments({ role: "USER" }),
    UserModel.countDocuments({}),
    ReviewModel.countDocuments({}),
  ]);

  const countsMap = new Map(orderCountsAgg.map((row) => [row._id, row.count]));
  const totalOrders = Array.from(countsMap.values()).reduce((a, b) => a + b, 0);
  const pendingOrders = countsMap.get("PENDING") ?? 0;
  const inProgressOrders =
    (countsMap.get("CONFIRMED") ?? 0) + (countsMap.get("SHIPPED") ?? 0);
  const deliveredOrders = countsMap.get("DELIVERED") ?? 0;
  const cancelledOrRejectedOrders =
    (countsMap.get("CANCELLED") ?? 0) + (countsMap.get("REJECTED") ?? 0);
  const returnRequestedOrders = countsMap.get("RETURN_REQUESTED") ?? 0;

  const revFacet = revenueAgg[0];
  const todayRevenue = Number((revFacet?.today[0]?.sum ?? 0).toFixed(2));
  const yesterdayRevenue = Number((revFacet?.yesterday[0]?.sum ?? 0).toFixed(2));
  const thisWeekRevenue = Number((revFacet?.thisWeek[0]?.sum ?? 0).toFixed(2));
  const lastWeekRevenue = Number((revFacet?.lastWeek[0]?.sum ?? 0).toFixed(2));
  const thisMonthRevenue = Number((revFacet?.thisMonth[0]?.sum ?? 0).toFixed(2));

  const totalsByType = new Map(
    (revFacet?.totals ?? []).map((row) => [row._id, row.sum]),
  );
  const grossSales = Number((totalsByType.get("SALE") ?? 0).toFixed(2));
  const totalRefunds = Number(
    Math.abs(totalsByType.get("REFUND") ?? 0).toFixed(2),
  );
  const totalRevenue = Number((grossSales - totalRefunds).toFixed(2));

  const dailyByDate = new Map(
    dailyRevenueAgg.map((row) => [row._id, Number(row.amount.toFixed(2))]),
  );
  const dailyRevenue: Array<{ date: string; amount: number }> = [];
  for (let i = 0; i < 7; i++) {
    const day = new Date(
      ranges.sevenDaysAgoStart.getTime() + i * 24 * 60 * 60 * 1000,
    );
    const isoDate = day.toISOString().slice(0, 10);
    dailyRevenue.push({
      date: isoDate,
      amount: dailyByDate.get(isoDate) ?? 0,
    });
  }

  return {
    totalOrders,
    pendingOrders,
    inProgressOrders,
    deliveredOrders,
    cancelledOrRejectedOrders,
    returnRequestedOrders,
    todayRevenue,
    yesterdayRevenue,
    thisWeekRevenue,
    lastWeekRevenue,
    thisMonthRevenue,
    totalRevenue,
    grossSales,
    totalRefunds,
    totalProducts,
    totalCustomers,
    totalUsers,
    totalReviews,
    lowStockProducts: lowStockDocs.map(serializeProduct),
    dailyRevenue,
    topProducts: topProductsAgg.map((item) => ({
      productId: String(item._id),
      name: item.name,
      unitsSold: item.unitsSold,
      revenue: Number(item.revenue.toFixed(2)),
    })),
  };
}
