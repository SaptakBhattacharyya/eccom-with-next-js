"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface ProductImageGalleryProps {
  images: string[];
  name: string;
}

export function ProductImageGallery({ images, name }: ProductImageGalleryProps) {
  const safeImages =
    images.length > 0 ? images : ["/images/products/mobile.svg"];
  const [selectedIndex, setSelectedIndex] = useState(0);
  const current = safeImages[selectedIndex] ?? safeImages[0];

  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row">
      {safeImages.length > 1 && (
        <div className="flex flex-row gap-2 sm:flex-col">
          {safeImages.map((img, idx) => (
            <button
              key={`${img}-${idx}`}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              aria-label={`View image ${idx + 1} of ${name}`}
              className={cn(
                "overflow-hidden rounded-xl border p-1.5 transition-colors",
                idx === selectedIndex
                  ? "border-[#143A2A] bg-[#E3EFE7]"
                  : "border-[#E6DFD3] bg-white hover:border-[#143A2A]/50",
              )}
            >
              <Image
                src={img}
                alt={`${name} thumbnail ${idx + 1}`}
                width={56}
                height={56}
                className="h-14 w-14 object-contain"
              />
            </button>
          ))}
        </div>
      )}
      <div className="flex flex-1 items-center justify-center overflow-hidden rounded-2xl bg-[#EFEAE0]/80">
        <Image
          src={current}
          alt={name}
          width={640}
          height={520}
          priority
          className="h-88 w-full object-cover"
        />
      </div>
    </div>
  );
}
