import Link from "next/link";
import { Suspense } from "react";
import { AdminProductForm } from "@/components/admin/AdminProductForm";
import { requireAdmin } from "@/lib/auth";
import AdminLoading from "../../loading";

async function AdminNewProductContent() {
  await requireAdmin("/admin/products/new");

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
          Add Product
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Create a new product using React Hook Form, Zod validation, and a
          Server Action.
        </p>
      </div>

      <AdminProductForm mode="create" />
    </div>
  );
}

export default function AdminNewProductPage() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AdminNewProductContent />
    </Suspense>
  );
}
