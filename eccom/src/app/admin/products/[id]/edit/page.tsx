import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminProductForm } from "@/components/admin/AdminProductForm";
import { updateProductAction } from "@/lib/actions/product.actions";
import { requireAdmin } from "@/lib/auth";
import { getProductById } from "@/lib/services/product.service";
import AdminLoading from "../../../loading";

async function AdminEditProductContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireAdmin(`/admin/products/${id}/edit`);

  let product;
  try {
    product = await getProductById(id);
  } catch {
    notFound();
  }

  const boundUpdateAction = updateProductAction.bind(null, product.id);

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/products"
          className="text-xs font-semibold text-indigo-400 hover:underline"
        >
          &larr; Back to Products
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-white">
          Edit Product: {product.name}
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          SKU: <span className="font-mono">{product.sku}</span>
        </p>
      </div>

      <AdminProductForm
        mode="edit"
        product={product}
        boundUpdateAction={boundUpdateAction}
      />
    </div>
  );
}

export default function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AdminEditProductContent params={params} />
    </Suspense>
  );
}
