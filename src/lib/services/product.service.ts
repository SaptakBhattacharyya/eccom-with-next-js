import mongoose from "mongoose";
import { getProductsPage } from "@/lib/catalog";
import { connectToDatabase } from "@/lib/mongodb";
import { serializeProduct } from "@/lib/serializers";
import {
  parseProductImages,
  parseVariantsText,
  type ProductFormInput,
  type ProductUpdateInput,
} from "@/lib/validations/product.schema";
import { OrderModel, ProductModel } from "@/models";
import type { PaginatedProductsResult, Product, ProductQueryParams } from "@/types";
import { ServiceError } from "./errors";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function escapeRegExp(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function listProducts(
  params: ProductQueryParams = {},
): Promise<PaginatedProductsResult> {
  return getProductsPage(params);
}

export async function getProductById(idOrSlug: string): Promise<Product> {
  await connectToDatabase();
  const orClauses: Array<Record<string, unknown>> = [
    { slug: idOrSlug.toLowerCase() },
    { sku: idOrSlug },
  ];
  if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
    orClauses.unshift({ _id: new mongoose.Types.ObjectId(idOrSlug) });
  }
  const doc = await ProductModel.findOne({ $or: orClauses }).lean();
  if (!doc) {
    throw new ServiceError(404, "Product not found.");
  }
  return serializeProduct(doc);
}

export async function listProductsAdmin(params: {
  search?: string;
  category?: string;
  page?: number;
  limit?: number;
} = {}): Promise<PaginatedProductsResult> {
  await connectToDatabase();

  const filter: Record<string, unknown> = {};
  if (params.category) {
    filter.category = params.category.toLowerCase();
  }
  if (params.search?.trim()) {
    const regex = new RegExp(escapeRegExp(params.search.trim()), "i");
    filter.$or = [{ name: regex }, { sku: regex }, { brand: regex }];
  }

  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(50, Math.max(1, params.limit ?? 10));
  const total = await ProductModel.countDocuments(filter);
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);

  const docs = await ProductModel.find(filter)
    .sort({ createdAt: -1 })
    .skip((safePage - 1) * limit)
    .limit(limit)
    .lean();

  return {
    products: docs.map(serializeProduct),
    total,
    page: safePage,
    limit,
    totalPages,
  };
}

export async function getAllProductsAdmin(): Promise<Product[]> {
  await connectToDatabase();
  const docs = await ProductModel.find({}).sort({ createdAt: -1 }).lean();
  return docs.map(serializeProduct);
}

export async function createProduct(
  input: ProductFormInput,
): Promise<Product> {
  await connectToDatabase();
  const existingSku = await ProductModel.exists({ sku: input.sku.trim() });
  if (existingSku) {
    throw new ServiceError(409, "A product with this SKU already exists.", {
      sku: ["This SKU is already in use."],
    });
  }

  const slug = `${slugify(input.name)}-${slugify(input.sku)}`;
  const images = parseProductImages(input.image, input.additionalImages);
  const variants = parseVariantsText(input.variantsText);

  const created = await ProductModel.create({
    sku: input.sku.trim(),
    name: input.name.trim(),
    slug,
    description: input.description.trim(),
    price: input.price,
    currency: "USD",
    category: input.category.trim().toLowerCase(),
    subCategory: input.subCategory.trim().toLowerCase(),
    brand: input.brand.trim(),
    images,
    variants,
    stock: input.stock,
    featured: input.featured,
    isActive: input.isActive,
    rating: 0,
    numReviews: 0,
  });

  return serializeProduct(created.toObject());
}

export async function updateProduct(
  id: string,
  input: ProductUpdateInput,
): Promise<Product> {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ServiceError(400, "Invalid product ID.");
  }
  await connectToDatabase();

  const updates: Record<string, unknown> = {};
  if (input.sku !== undefined) updates.sku = input.sku.trim();
  if (input.name !== undefined) updates.name = input.name.trim();
  if (input.description !== undefined)
    updates.description = input.description.trim();
  if (input.price !== undefined) updates.price = input.price;
  if (input.stock !== undefined) updates.stock = input.stock;
  if (input.category !== undefined)
    updates.category = input.category.trim().toLowerCase();
  if (input.subCategory !== undefined)
    updates.subCategory = input.subCategory.trim().toLowerCase();
  if (input.brand !== undefined) updates.brand = input.brand.trim();
  if (input.image !== undefined) {
    updates.images = parseProductImages(input.image, input.additionalImages);
  }
  if (input.variantsText !== undefined) {
    updates.variants = parseVariantsText(input.variantsText);
  }
  if (input.featured !== undefined) updates.featured = input.featured;
  if (input.isActive !== undefined) updates.isActive = input.isActive;

  const updated = await ProductModel.findByIdAndUpdate(
    id,
    { $set: updates },
    { returnDocument: "after", runValidators: true },
  ).lean();

  if (!updated) {
    throw new ServiceError(404, "Product not found.");
  }
  return serializeProduct(updated);
}

/**
 * Deletes a product; performs soft delete (isActive: false) if referenced by existing orders.
 */
export async function deleteProduct(
  id: string,
): Promise<{ slug: string; softDeleted: boolean }> {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ServiceError(400, "Invalid product ID.");
  }
  await connectToDatabase();

  const productObjectId = new mongoose.Types.ObjectId(id);
  const existing = await ProductModel.findById(productObjectId).lean();
  if (!existing) {
    throw new ServiceError(404, "Product not found.");
  }

  const referencedInOrders = await OrderModel.exists({
    "items.product": productObjectId,
  });

  if (referencedInOrders) {
    await ProductModel.updateOne(
      { _id: productObjectId },
      { $set: { isActive: false, featured: false } },
    );
    return { slug: existing.slug, softDeleted: true };
  }

  await ProductModel.deleteOne({ _id: productObjectId });
  return { slug: existing.slug, softDeleted: false };
}
