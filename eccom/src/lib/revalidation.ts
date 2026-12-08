import { revalidatePath, revalidateTag } from "next/cache";

export function revalidateProductCaches(productId?: string, slug?: string) {
  revalidateTag("products", { expire: 0 });
  revalidateTag("categories", { expire: 0 });

  if (productId) {
    revalidateTag(`product-${productId}`, { expire: 0 });
    revalidatePath(`/products/${productId}`);
    revalidatePath(`/admin/products/${productId}/edit`);
  }
  if (slug) {
    revalidateTag(`product-${slug}`, { expire: 0 });
    revalidatePath(`/products/${slug}`);
  }

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/categories", "layout");
  revalidatePath("/shop", "layout");
  revalidatePath("/store", "layout");
  revalidatePath("/admin/products");
  revalidatePath("/admin");
}

export function revalidateReviewCaches(productId: string, slug?: string) {
  revalidateTag(`reviews-${productId}`, { expire: 0 });
  revalidateTag(`product-${productId}`, { expire: 0 });
  revalidateTag("products", { expire: 0 });
  revalidatePath(`/products/${productId}`);
  if (slug) {
    revalidatePath(`/products/${slug}`);
  }
  revalidatePath("/admin/reviews");
  revalidatePath("/admin");
}

export function revalidateOrderCaches(orderId?: string) {
  revalidatePath("/orders");
  revalidatePath("/account");
  if (orderId) {
    revalidatePath(`/orders/${orderId}`);
    revalidatePath(`/orders/${orderId}/success`);
    revalidatePath(`/admin/orders/${orderId}`);
  }
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
}
