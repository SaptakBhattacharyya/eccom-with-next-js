"use client";

import { useState } from "react";
import type { ProductVariantGroup } from "@/types";
import { AddToCartButton } from "./AddToCartButton";
import { QuantitySelector } from "./QuantitySelector";
import { VariantSelector } from "./VariantSelector";
import { WishlistToggleButton } from "./WishlistToggleButton";

interface ProductPurchasePanelProps {
  productId: string;
  name: string;
  slug: string;
  price: number;
  image: string;
  stock: number;
  variants: ProductVariantGroup[];
}

export function ProductPurchasePanel({
  productId,
  name,
  slug,
  price,
  image,
  stock,
  variants,
}: ProductPurchasePanelProps) {
  const [selectedVariants, setSelectedVariants] = useState<
    Record<string, string>
  >(() =>
    Object.fromEntries(
      variants
        .filter((group) => group.options.length > 0)
        .map((group) => [group.label, group.options[0]]),
    ),
  );
  const [quantity, setQuantity] = useState(1);

  const variant =
    variants.length > 0
      ? variants
          .map((g) => selectedVariants[g.label] ?? g.options[0])
          .filter(Boolean)
          .join(" / ")
      : undefined;

  return (
    <div className="space-y-6">
      <VariantSelector
        variants={variants}
        selected={selectedVariants}
        onSelect={(label, option) =>
          setSelectedVariants((prev) => ({ ...prev, [label]: option }))
        }
      />

      <div className="flex flex-wrap items-center gap-4">
        <QuantitySelector
          quantity={quantity}
          maxStock={stock}
          onChange={setQuantity}
        />
        <AddToCartButton
          productId={productId}
          name={name}
          slug={slug}
          price={price}
          image={image}
          stock={stock}
          quantity={quantity}
          variant={variant}
        />
        <WishlistToggleButton productId={productId} />
      </div>
    </div>
  );
}
