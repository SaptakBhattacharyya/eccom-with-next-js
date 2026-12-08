import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/types";
import { AddToCartButton } from "./AddToCartButton";
import { WishlistToggleButton } from "./WishlistToggleButton";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const defaultVariant =
    product.variants.length > 0
      ? product.variants
          .map((g) => g.options[0])
          .filter(Boolean)
          .join(" / ") || undefined
      : undefined;

  return (
    <article className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E6DFD3] bg-white transition-all hover:-translate-y-0.5 hover:shadow-md">
      {product.featured && (
        <span className="absolute top-3 left-3 z-10 rounded-full bg-[#143A2A] px-2.5 py-1 text-[10px] font-semibold tracking-wide text-white">
          Best Seller
        </span>
      )}
      <div className="absolute top-3 right-3 z-10">
        <WishlistToggleButton productId={product.id} compact />
      </div>

      <div>
        <Link
          href={`/products/${product.id}`}
          className="block overflow-hidden bg-[#EFEAE0]/75 p-6"
        >
          <Image
            src={product.image}
            alt={product.name}
            width={400}
            height={300}
            className="h-44 w-full object-contain transition-transform duration-300 group-hover:scale-105"
          />
        </Link>
        <div className="space-y-1.5 px-5 pt-4 pb-3">
          <Link href={`/products/${product.id}`} className="block">
            <h3 className="truncate text-base font-semibold text-[#1A1D1B] transition-colors group-hover:text-[#143A2A]">
              {product.name}
            </h3>
          </Link>
          <div className="flex items-center justify-between gap-2">
            <span className="text-base font-bold text-[#1A1D1B]">
              {formatPrice(product.price, product.currency)}
            </span>
            <span className="text-xs font-medium text-[#575A55]">
              <span className="text-amber-500">&#9733;</span>{" "}
              {product.rating.toFixed(1)}
              {product.numReviews > 0 ? ` (${product.numReviews})` : ""}
            </span>
          </div>
          <p className="text-xs font-medium capitalize text-[#767A73]">
            {product.brand} &bull; {product.category}
          </p>
        </div>
      </div>

      <div className="px-5 pt-1 pb-4">
        <AddToCartButton
          productId={product.id}
          name={product.name}
          slug={product.slug}
          price={product.price}
          image={product.image}
          stock={product.stock}
          quantity={1}
          variant={defaultVariant}
          compact
        />
      </div>
    </article>
  );
}
