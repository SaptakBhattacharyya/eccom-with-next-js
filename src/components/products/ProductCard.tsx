import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/types";
import { WishlistToggleButton } from "./WishlistToggleButton";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <article className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/60">
      <div className="absolute top-3 right-3 z-10">
        <WishlistToggleButton productId={product.id} compact />
      </div>

      <div>
        <Link
          href={`/products/${product.id}`}
          className="block overflow-hidden bg-slate-100 p-4 dark:bg-slate-900"
        >
          <Image
            src={product.image}
            alt={product.name}
            width={400}
            height={300}
            className="h-44 w-full object-contain transition-transform duration-300 group-hover:scale-105"
          />
        </Link>
        <div className="p-5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium capitalize text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              {product.category} / {product.subCategory}
            </span>
            <span className="font-medium text-amber-600 dark:text-amber-400">
              &#9733; {product.rating.toFixed(1)}
            </span>
          </div>
          <Link href={`/products/${product.id}`} className="mt-3 block">
            <h3 className="text-base font-semibold text-slate-900 transition-colors group-hover:text-emerald-600 dark:text-white dark:group-hover:text-emerald-400">
              {product.name}
            </h3>
          </Link>
          <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            {product.brand}
          </p>
          <p className="mt-2 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">
            {product.description}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3.5 dark:border-slate-800">
        <span className="text-base font-bold text-slate-900 dark:text-white">
          {formatPrice(product.price, product.currency)}
        </span>
        <Link
          href={`/products/${product.id}`}
          className="rounded-full bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-600 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
        >
          View Details
        </Link>
      </div>
    </article>
  );
}
