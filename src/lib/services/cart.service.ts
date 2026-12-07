import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { CartModel, ProductModel, type ProductSchemaDoc } from "@/models";
import type { CartItem } from "@/types";
import { ServiceError } from "./errors";

export interface RawCartLineInput {
  productId: string;
  variant?: string;
  quantity: number;
}

function makeLineKey(productId: string, variant?: string): string {
  return `${productId}::${variant?.trim() ?? ""}`;
}

async function hydrateCartLines(
  rawLines: Array<{ productId: string; variant: string; quantity: number }>,
): Promise<{
  dbLines: Array<{
    product: mongoose.Types.ObjectId;
    variant: string;
    quantity: number;
  }>;
  items: CartItem[];
}> {
  const validIds = Array.from(
    new Set(
      rawLines
        .map((line) => line.productId)
        .filter((id) => mongoose.Types.ObjectId.isValid(id)),
    ),
  );

  if (validIds.length === 0) {
    return { dbLines: [], items: [] };
  }

  const products = await ProductModel.find({
    _id: { $in: validIds.map((id) => new mongoose.Types.ObjectId(id)) },
    isActive: true,
    stock: { $gt: 0 },
  }).lean();

  const productById = new Map<string, ProductSchemaDoc>(
    products.map((doc) => [doc._id.toString(), doc]),
  );

  const dbLines: Array<{
    product: mongoose.Types.ObjectId;
    variant: string;
    quantity: number;
  }> = [];
  const items: CartItem[] = [];

  for (const line of rawLines) {
    const product = productById.get(line.productId);
    if (!product) continue;

    const clampedQty = Math.min(Math.max(1, line.quantity), product.stock);
    const variant = line.variant.trim();

    dbLines.push({
      product: product._id,
      variant,
      quantity: clampedQty,
    });

    items.push({
      productId: product._id.toString(),
      name: product.name,
      slug: product.slug,
      price: product.price,
      image: product.images[0] ?? "/images/products/mobile.svg",
      variant: variant || undefined,
      stock: product.stock,
      quantity: clampedQty,
    });
  }

  return { dbLines, items };
}

/**
 * Fetches the logged-in user's cart from MongoDB, dropping inactive or deleted items.
 */
export async function getUserCart(userId: string): Promise<CartItem[]> {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new ServiceError(401, "Invalid session user.");
  }

  await connectToDatabase();
  const cartDoc = await CartModel.findOne({
    user: new mongoose.Types.ObjectId(userId),
  }).lean();

  if (!cartDoc || cartDoc.items.length === 0) {
    return [];
  }

  const rawLines = cartDoc.items.map((item) => ({
    productId: item.product.toString(),
    variant: item.variant ?? "",
    quantity: item.quantity,
  }));

  const { dbLines, items } = await hydrateCartLines(rawLines);
  if (dbLines.length !== cartDoc.items.length) {
    await CartModel.updateOne(
      { _id: cartDoc._id },
      { $set: { items: dbLines } },
    );
  }

  return items;
}

/**
 * Merges incoming guest localStorage cart items with the user's persisted DB cart.
 */
export async function mergeUserCart(
  userId: string,
  guestItems: RawCartLineInput[],
): Promise<CartItem[]> {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new ServiceError(401, "Invalid session user.");
  }

  await connectToDatabase();
  const userObjectId = new mongoose.Types.ObjectId(userId);
  const existingCart = await CartModel.findOne({ user: userObjectId }).lean();

  const mergedMap = new Map<
    string,
    { productId: string; variant: string; quantity: number }
  >();

  for (const existing of existingCart?.items ?? []) {
    const productId = existing.product.toString();
    const variant = existing.variant ?? "";
    const key = makeLineKey(productId, variant);
    const prev = mergedMap.get(key);
    mergedMap.set(key, {
      productId,
      variant,
      quantity: (prev?.quantity ?? 0) + existing.quantity,
    });
  }

  for (const incoming of guestItems) {
    if (!mongoose.Types.ObjectId.isValid(incoming.productId)) continue;
    const variant = incoming.variant?.trim() ?? "";
    const key = makeLineKey(incoming.productId, variant);
    const prev = mergedMap.get(key);
    mergedMap.set(key, {
      productId: incoming.productId,
      variant,
      quantity: (prev?.quantity ?? 0) + Math.max(1, incoming.quantity),
    });
  }

  const { dbLines, items } = await hydrateCartLines(
    Array.from(mergedMap.values()),
  );

  await CartModel.findOneAndUpdate(
    { user: userObjectId },
    { $set: { user: userObjectId, items: dbLines } },
    { upsert: true, returnDocument: "after" },
  );

  return items;
}

/**
 * Replaces the logged-in user's DB cart with the provided items (validated against DB stock).
 */
export async function replaceUserCart(
  userId: string,
  nextItems: RawCartLineInput[],
): Promise<CartItem[]> {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new ServiceError(401, "Invalid session user.");
  }

  await connectToDatabase();
  const userObjectId = new mongoose.Types.ObjectId(userId);

  const dedupedMap = new Map<
    string,
    { productId: string; variant: string; quantity: number }
  >();

  for (const item of nextItems) {
    if (!mongoose.Types.ObjectId.isValid(item.productId)) continue;
    const variant = item.variant?.trim() ?? "";
    const key = makeLineKey(item.productId, variant);
    const prev = dedupedMap.get(key);
    dedupedMap.set(key, {
      productId: item.productId,
      variant,
      quantity: (prev?.quantity ?? 0) + Math.max(1, item.quantity),
    });
  }

  const { dbLines, items } = await hydrateCartLines(
    Array.from(dedupedMap.values()),
  );

  await CartModel.findOneAndUpdate(
    { user: userObjectId },
    { $set: { user: userObjectId, items: dbLines } },
    { upsert: true, returnDocument: "after" },
  );

  return items;
}
