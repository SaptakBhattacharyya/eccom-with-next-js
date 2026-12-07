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
    <div className="space-y-3">
      <div className="flex items-center justify-center rounded-2xl bg-slate-100 p-8 dark:bg-slate-900">
        <Image
          src={current}
          alt={name}
          width={420}
          height={320}
          priority
          className="h-72 w-full object-contain"
        />
      </div>
      {safeImages.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {safeImages.map((img, idx) => (
            <button
              key={`${img}-${idx}`}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              aria-label={`View image ${idx + 1} of ${name}`}
              className={cn(
                "overflow-hidden rounded-xl border p-1.5 transition-colors",
                idx === selectedIndex
                  ? "border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40"
                  : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900",
              )}
            >
              <Image
                src={img}
                alt={`${name} thumbnail ${idx + 1}`}
                width={56}
                height={56}
                className="h-12 w-12 object-contain"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
