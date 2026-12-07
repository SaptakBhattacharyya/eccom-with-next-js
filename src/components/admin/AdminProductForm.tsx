"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { createProductAction } from "@/lib/actions/product.actions";
import {
  productFormSchema,
  type ProductFormInput,
} from "@/lib/validations/product.schema";
import type { ActionResult, Product } from "@/types";

interface AdminProductFormProps {
  mode: "create" | "edit";
  product?: Product;
  boundUpdateAction?: (
    input: ProductFormInput,
  ) => Promise<ActionResult<Product>>;
}

function formatVariantsText(product?: Product): string {
  if (!product?.variants?.length) return "";
  return product.variants
    .map((group) => `${group.label}: ${group.options.join(", ")}`)
    .join("\n");
}

export function AdminProductForm({
  mode,
  product,
  boundUpdateAction,
}: AdminProductFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormInput>({
    resolver: zodResolver(productFormSchema),
    defaultValues: product
      ? {
          sku: product.sku,
          name: product.name,
          description: product.description,
          price: product.price,
          stock: product.stock,
          category: product.category,
          subCategory: product.subCategory,
          brand: product.brand,
          image: product.images[0] ?? product.image,
          additionalImages: product.images.slice(1).join("\n"),
          variantsText: formatVariantsText(product),
          featured: product.featured,
          isActive: product.isActive,
        }
      : {
          sku: "",
          name: "",
          description: "",
          price: 99,
          stock: 20,
          category: "electronics",
          subCategory: "mobile",
          brand: "ApexTech",
          image: "/images/products/mobile.svg",
          additionalImages: "",
          variantsText: "Color: Obsidian Black, Natural Titanium",
          featured: false,
          isActive: true,
        },
  });

  function onSubmit(values: ProductFormInput) {
    setFeedback(null);
    startTransition(async () => {
      const result =
        mode === "edit" && boundUpdateAction
          ? await boundUpdateAction(values)
          : await createProductAction(values);

      if (!result.success) {
        if (result.fieldErrors) {
          for (const [key, messages] of Object.entries(result.fieldErrors)) {
            if (messages?.[0]) {
              setError(key as keyof ProductFormInput, {
                message: messages[0],
              });
            }
          }
        }
        setFeedback({ type: "error", message: result.message });
        return;
      }

      setFeedback({ type: "success", message: result.message });
      router.push("/admin/products");
      router.refresh();
    });
  }

  const busy = isPending || isSubmitting;

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900 p-6"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label
            htmlFor="pf-sku"
            className="mb-1 block text-xs font-semibold text-slate-300"
          >
            SKU
          </label>
          <input
            id="pf-sku"
            type="text"
            aria-invalid={Boolean(errors.sku)}
            aria-describedby={errors.sku ? "pf-sku-error" : undefined}
            {...register("sku")}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
          {errors.sku && (
            <p id="pf-sku-error" role="alert" className="mt-1 text-xs text-rose-400">
              {errors.sku.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="pf-name"
            className="mb-1 block text-xs font-semibold text-slate-300"
          >
            Product name
          </label>
          <input
            id="pf-name"
            type="text"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "pf-name-error" : undefined}
            {...register("name")}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
          {errors.name && (
            <p id="pf-name-error" role="alert" className="mt-1 text-xs text-rose-400">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="pf-brand"
            className="mb-1 block text-xs font-semibold text-slate-300"
          >
            Brand
          </label>
          <input
            id="pf-brand"
            type="text"
            aria-invalid={Boolean(errors.brand)}
            aria-describedby={errors.brand ? "pf-brand-error" : undefined}
            {...register("brand")}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
          {errors.brand && (
            <p id="pf-brand-error" role="alert" className="mt-1 text-xs text-rose-400">
              {errors.brand.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="pf-price"
            className="mb-1 block text-xs font-semibold text-slate-300"
          >
            Price (USD)
          </label>
          <input
            id="pf-price"
            type="number"
            step="0.01"
            aria-invalid={Boolean(errors.price)}
            aria-describedby={errors.price ? "pf-price-error" : undefined}
            {...register("price", { valueAsNumber: true })}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
          {errors.price && (
            <p id="pf-price-error" role="alert" className="mt-1 text-xs text-rose-400">
              {errors.price.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="pf-stock"
            className="mb-1 block text-xs font-semibold text-slate-300"
          >
            Stock
          </label>
          <input
            id="pf-stock"
            type="number"
            aria-invalid={Boolean(errors.stock)}
            aria-describedby={errors.stock ? "pf-stock-error" : undefined}
            {...register("stock", { valueAsNumber: true })}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
          {errors.stock && (
            <p id="pf-stock-error" role="alert" className="mt-1 text-xs text-rose-400">
              {errors.stock.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="pf-category"
            className="mb-1 block text-xs font-semibold text-slate-300"
          >
            Category
          </label>
          <input
            id="pf-category"
            type="text"
            aria-invalid={Boolean(errors.category)}
            aria-describedby={errors.category ? "pf-category-error" : undefined}
            {...register("category")}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
          {errors.category && (
            <p
              id="pf-category-error"
              role="alert"
              className="mt-1 text-xs text-rose-400"
            >
              {errors.category.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="pf-subCategory"
            className="mb-1 block text-xs font-semibold text-slate-300"
          >
            Subcategory
          </label>
          <input
            id="pf-subCategory"
            type="text"
            aria-invalid={Boolean(errors.subCategory)}
            aria-describedby={
              errors.subCategory ? "pf-subCategory-error" : undefined
            }
            {...register("subCategory")}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
          {errors.subCategory && (
            <p
              id="pf-subCategory-error"
              role="alert"
              className="mt-1 text-xs text-rose-400"
            >
              {errors.subCategory.message}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="pf-image"
            className="mb-1 block text-xs font-semibold text-slate-300"
          >
            Primary Image Path / URL
          </label>
          <input
            id="pf-image"
            type="text"
            aria-invalid={Boolean(errors.image)}
            aria-describedby={errors.image ? "pf-image-error" : undefined}
            {...register("image")}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
          {errors.image && (
            <p id="pf-image-error" role="alert" className="mt-1 text-xs text-rose-400">
              {errors.image.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="pf-additionalImages"
            className="mb-1 block text-xs font-semibold text-slate-300"
          >
            Additional Image URLs (one per line or comma-separated)
          </label>
          <textarea
            id="pf-additionalImages"
            rows={2}
            {...register("additionalImages")}
            placeholder="/images/products/audio.svg"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
        </div>

        <div>
          <label
            htmlFor="pf-variantsText"
            className="mb-1 block text-xs font-semibold text-slate-300"
          >
            Variants (one group per line: &quot;Label: opt1, opt2&quot;)
          </label>
          <textarea
            id="pf-variantsText"
            rows={2}
            {...register("variantsText")}
            placeholder="Color: Obsidian Black, Silver&#10;Storage: 128GB, 256GB"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="pf-description"
          className="mb-1 block text-xs font-semibold text-slate-300"
        >
          Description
        </label>
        <textarea
          id="pf-description"
          rows={3}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={
            errors.description ? "pf-description-error" : undefined
          }
          {...register("description")}
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
        />
        {errors.description && (
          <p
            id="pf-description-error"
            role="alert"
            className="mt-1 text-xs text-rose-400"
          >
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-6">
        <label className="flex items-center gap-2 text-xs font-medium text-slate-300">
          <input
            type="checkbox"
            {...register("featured")}
            className="h-4 w-4 rounded border-slate-600 bg-slate-950"
          />
          Featured on storefront
        </label>
        <label className="flex items-center gap-2 text-xs font-medium text-slate-300">
          <input
            type="checkbox"
            {...register("isActive")}
            className="h-4 w-4 rounded border-slate-600 bg-slate-950"
          />
          Active in catalog
        </label>
      </div>

      {feedback && (
        <p
          role="alert"
          className={
            feedback.type === "error"
              ? "text-xs font-medium text-rose-400"
              : "text-xs font-medium text-emerald-400"
          }
        >
          {feedback.message}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={busy}
          className="rounded-full bg-indigo-600 px-6 py-2.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
        >
          {busy
            ? mode === "edit"
              ? "Saving Changes..."
              : "Creating Product..."
            : mode === "edit"
              ? "Save Changes"
              : "Create Product"}
        </button>
        <Link
          href="/admin/products"
          className="rounded-full border border-slate-700 px-5 py-2.5 text-xs font-semibold text-slate-300 hover:bg-slate-800"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
