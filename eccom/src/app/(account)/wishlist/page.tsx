import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { WishlistToggleButton } from "@/components/products/WishlistToggleButton";
import { getUserWishlistProducts } from "@/lib/account-data";
import { requireSession } from "@/lib/auth";
import { formatPrice } from "@/lib/utils";
import AccountLoading from "../loading";

async function WishlistContent() {
  const session = await requireSession("/wishlist");
  const products = await getUserWishlistProducts(session.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Wishlist ({products.length})
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Products saved to your account.
        </p>
      </div>

      {products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-10 text-center dark:border-slate-700 dark:bg-slate-900/40">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Your wishlist is currently empty.
          </p>
          <Link
            href="/products"
            className="mt-4 inline-flex rounded-full bg-slate-900 px-5 py-2 text-xs font-semibold text-white dark:bg-emerald-500 dark:text-slate-950"
          >
            Discover Products
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          {products.map((product) => (
            <div
              key={product.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/60"
            >
              <div className="flex items-center gap-4">
                <Image
                  src={product.image}
                  alt={product.name}
                  width={72}
                  height={72}
                  className="h-18 w-18 rounded-xl bg-slate-100 object-contain p-2 dark:bg-slate-900"
                />
                <div>
                  <Link
                    href={`/products/${product.id}`}
                    className="font-semibold text-slate-900 hover:text-emerald-600 dark:text-white"
                  >
                    {product.name}
                  </Link>
                  <p className="mt-1 text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    {formatPrice(product.price, product.currency)}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-3">
                <Link
                  href={`/products/${product.id}`}
                  className="rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white dark:bg-emerald-500 dark:text-slate-950"
                >
                  View Product
                </Link>
                <WishlistToggleButton productId={product.id} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function WishlistPage() {
  return (
    <Suspense fallback={<AccountLoading />}>
      <WishlistContent />
    </Suspense>
  );
}
