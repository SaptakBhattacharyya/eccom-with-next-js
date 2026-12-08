"use server";

import { getSession } from "@/lib/auth";
import { revalidateProductCaches } from "@/lib/revalidation";
import { ServiceError } from "@/lib/services/errors";
import {
  createProduct,
  deleteProduct,
  updateProduct,
} from "@/lib/services/product.service";
import { formatZodFieldErrors } from "@/lib/validations/helpers";
import {
  productFormSchema,
  productUpdateSchema,
  type ProductFormInput,
  type ProductUpdateInput,
} from "@/lib/validations/product.schema";
import type { ActionResult, Product } from "@/types";

export async function createProductAction(
  input: ProductFormInput,
): Promise<ActionResult<Product>> {
  const session = await getSession();
  if (!session) {
    return { success: false, message: "Authentication required." };
  }
  if (session.role !== "ADMIN") {
    return { success: false, message: "Admin authorization required." };
  }

  const parsed = productFormSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the product form validation errors.",
      fieldErrors: formatZodFieldErrors(parsed.error),
    };
  }

  try {
    const product = await createProduct(parsed.data);
    revalidateProductCaches(product.id, product.slug);
    return {
      success: true,
      message: "Product created successfully.",
      data: product,
    };
  } catch (error) {
    if (error instanceof ServiceError) {
      return {
        success: false,
        message: error.message,
        fieldErrors: error.fieldErrors,
      };
    }
    return { success: false, message: "Failed to create product." };
  }
}

export async function updateProductAction(
  productId: string,
  input: ProductUpdateInput,
): Promise<ActionResult<Product>> {
  const session = await getSession();
  if (!session) {
    return { success: false, message: "Authentication required." };
  }
  if (session.role !== "ADMIN") {
    return { success: false, message: "Admin authorization required." };
  }

  const parsed = productUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid product update values.",
      fieldErrors: formatZodFieldErrors(parsed.error),
    };
  }

  try {
    const updated = await updateProduct(productId, parsed.data);
    revalidateProductCaches(updated.id, updated.slug);
    return {
      success: true,
      message: "Product updated successfully.",
      data: updated,
    };
  } catch (error) {
    if (error instanceof ServiceError) {
      return {
        success: false,
        message: error.message,
        fieldErrors: error.fieldErrors,
      };
    }
    return { success: false, message: "Failed to update product." };
  }
}

export async function deleteProductAction(
  productId: string,
): Promise<ActionResult> {
  const session = await getSession();
  if (!session) {
    return { success: false, message: "Authentication required." };
  }
  if (session.role !== "ADMIN") {
    return { success: false, message: "Admin authorization required." };
  }

  try {
    const { slug, softDeleted } = await deleteProduct(productId);
    revalidateProductCaches(productId, slug);
    return {
      success: true,
      message: softDeleted
        ? "Product deactivated (soft-deleted) because existing orders reference it."
        : "Product permanently deleted.",
    };
  } catch (error) {
    if (error instanceof ServiceError) {
      return { success: false, message: error.message };
    }
    return { success: false, message: "Failed to delete product." };
  }
}
