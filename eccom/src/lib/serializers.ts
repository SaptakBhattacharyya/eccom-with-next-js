import type {
  OrderSchemaDoc,
  ProductSchemaDoc,
  ReviewSchemaDoc,
  UserSchemaDoc,
} from "@/models";
import type {
  OrderStatus,
  OrderSummary,
  Product,
  ReviewItem,
  UserProfile,
  UserRole,
} from "@/types";

interface PopulatedUserRef {
  _id?: { toString(): string };
  name?: string;
  email?: string;
}

function resolveUserRef(
  ref: unknown,
  fallbackId = "",
): { id: string; name: string; email: string } {
  if (ref && typeof ref === "object" && "_id" in ref) {
    const pop = ref as PopulatedUserRef;
    return {
      id: pop._id?.toString() ?? fallbackId,
      name: pop.name ?? "Customer",
      email: pop.email ?? "",
    };
  }
  return {
    id: ref ? String(ref) : fallbackId,
    name: "Customer",
    email: "",
  };
}

export function serializeProduct(doc: ProductSchemaDoc): Product {
  const images = Array.isArray(doc.images) ? [...doc.images] : [];
  return {
    id: doc._id.toString(),
    sku: doc.sku,
    name: doc.name,
    slug: doc.slug,
    description: doc.description,
    price: doc.price,
    currency: doc.currency ?? "USD",
    image: images[0] ?? "/images/products/mobile.svg",
    images,
    category: doc.category,
    subCategory: doc.subCategory,
    brand: doc.brand,
    variants: (doc.variants ?? []).map((group) => ({
      label: group.label,
      options: [...(group.options ?? [])],
    })),
    stock: doc.stock,
    featured: Boolean(doc.featured),
    isActive: doc.isActive !== false,
    rating: doc.rating ?? 0,
    numReviews: doc.numReviews ?? 0,
    createdAt:
      doc.createdAt instanceof Date ? doc.createdAt.toISOString() : undefined,
  };
}

export function serializeReview(doc: ReviewSchemaDoc): ReviewItem {
  const userInfo = resolveUserRef(doc.user);
  const productVal = doc.product as unknown;
  const productId =
    productVal && typeof productVal === "object" && "_id" in productVal
      ? String((productVal as { _id: unknown })._id)
      : String(productVal);

  return {
    id: doc._id.toString(),
    productId,
    userId: userInfo.id,
    userName: userInfo.name,
    rating: doc.rating,
    comment: doc.comment,
    createdAt:
      doc.createdAt instanceof Date ? doc.createdAt.toISOString() : "",
  };
}

export function serializeOrder(doc: OrderSchemaDoc): OrderSummary {
  const userInfo = resolveUserRef(doc.user);

  return {
    id: doc._id.toString(),
    orderNumber: doc.orderNumber,
    userId: userInfo.id,
    userName: userInfo.name,
    userEmail: userInfo.email,
    items: (doc.items ?? []).map((item) => ({
      productId: item.product.toString(),
      name: item.name,
      image: item.image,
      price: item.price,
      variant: item.variant || undefined,
      quantity: item.quantity,
    })),
    shippingAddress: {
      fullName: doc.shippingAddress?.fullName ?? "",
      phone: doc.shippingAddress?.phone ?? "",
      addressLine: doc.shippingAddress?.addressLine ?? "",
      city: doc.shippingAddress?.city ?? "",
      state: doc.shippingAddress?.state ?? "",
      pincode: doc.shippingAddress?.pincode ?? "",
    },
    subtotal: doc.subtotal,
    shippingFee: doc.shippingFee,
    total: doc.total,
    currency: doc.currency ?? "USD",
    paymentMethod: "COD",
    status: doc.status as OrderStatus,
    statusHistory: (doc.statusHistory ?? []).map((entry) => ({
      status: entry.status as OrderStatus,
      changedBy: entry.changedBy.toString(),
      role: entry.role as UserRole,
      note: entry.note ?? undefined,
      changedAt:
        entry.changedAt instanceof Date ? entry.changedAt.toISOString() : "",
    })),
    deliveredAt:
      doc.deliveredAt instanceof Date ? doc.deliveredAt.toISOString() : undefined,
    createdAt:
      doc.createdAt instanceof Date ? doc.createdAt.toISOString() : "",
  };
}

export function serializeUser(doc: UserSchemaDoc): UserProfile {
  return {
    id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    image: doc.image ?? null,
    role: doc.role as UserRole,
    wishlist: (doc.wishlist ?? []).map((id) => id.toString()),
    createdAt:
      doc.createdAt instanceof Date ? doc.createdAt.toISOString() : "",
  };
}
