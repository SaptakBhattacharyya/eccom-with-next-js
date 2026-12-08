export interface NavLink {
  label: string;
  href: string;
}

export interface ProductVariantGroup {
  label: string;
  options: string[];
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  currency: string;
  image: string;
  images: string[];
  category: string;
  subCategory: string;
  brand: string;
  variants: ProductVariantGroup[];
  stock: number;
  featured: boolean;
  isActive: boolean;
  rating: number;
  numReviews: number;
  createdAt?: string;
}

export interface ReviewItem {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  verifiedPurchase?: boolean;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  name: string;
  slug?: string;
  price: number;
  image: string;
  variant?: string;
  stock: number;
  quantity: number;
}

export type UserRole = "USER" | "ADMIN";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
}

export interface UserProfile extends SessionUser {
  wishlist: string[];
  orderCount?: number;
  createdAt: string;
}

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "REJECTED"
  | "RETURN_REQUESTED"
  | "RETURNED"
  | "RETURN_REJECTED";

export interface OrderItem {
  productId: string;
  name: string;
  image: string;
  price: number;
  variant?: string;
  quantity: number;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
}

export interface OrderStatusHistoryEntry {
  status: OrderStatus;
  changedBy: string;
  role: UserRole;
  note?: string;
  changedAt: string;
}

export interface OrderSummary {
  id: string;
  orderNumber: string;
  userId: string;
  userName: string;
  userEmail: string;
  items: OrderItem[];
  shippingAddress: ShippingAddress;
  subtotal: number;
  shippingFee: number;
  total: number;
  currency: string;
  paymentMethod: "COD";
  status: OrderStatus;
  statusHistory: OrderStatusHistoryEntry[];
  deliveredAt?: string;
  createdAt: string;
}

export interface RevenueEntryItem {
  id: string;
  orderId: string;
  type: "SALE" | "REFUND";
  amount: number;
  createdAt: string;
}

export interface SubCategorySummary {
  slug: string;
  count: number;
}

export interface CategorySummary {
  slug: string;
  count: number;
  subCategories: SubCategorySummary[];
}

export interface CatalogFiltersMeta {
  categories: CategorySummary[];
  brands: string[];
  minPrice: number;
  maxPrice: number;
}

export type ProductSortOption =
  | "featured"
  | "newest"
  | "price-asc"
  | "price-desc"
  | "rating";

export interface ProductQueryParams {
  search?: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: ProductSortOption;
  page?: number;
  limit?: number;
}

export interface PaginatedProductsResult {
  products: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedOrdersResult {
  orders: OrderSummary[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AdminMetrics {
  totalOrders: number;
  pendingOrders: number;
  inProgressOrders: number;
  deliveredOrders: number;
  cancelledOrRejectedOrders: number;
  returnRequestedOrders: number;
  todayRevenue: number;
  yesterdayRevenue: number;
  thisWeekRevenue: number;
  lastWeekRevenue: number;
  thisMonthRevenue: number;
  totalRevenue: number;
  grossSales: number;
  totalRefunds: number;
  totalProducts: number;
  totalCustomers: number;
  totalUsers: number;
  totalReviews: number;
  lowStockProducts: Product[];
  dailyRevenue: Array<{ date: string; amount: number }>;
  topProducts: Array<{
    productId: string;
    name: string;
    unitsSold: number;
    revenue: number;
  }>;
}

export interface ActionResult<T = undefined> {
  success: boolean;
  message: string;
  fieldErrors?: Record<string, string[] | undefined>;
  data?: T;
}
