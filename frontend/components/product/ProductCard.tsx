"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Product } from "@/types";
import { formatPricePKR, getSoberSwatchColor } from "@/lib/utils";
import { getOptimizedImageUrl } from "@/lib/imagekit";
import SafeImage from "@/components/common/SafeImage";
import { Sparkles } from "lucide-react";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const [selectedVariationIndex, setSelectedVariationIndex] = useState<number>(0);
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const [isHovered, setIsHovered] = useState(false);

  const currentVariation = product.variations?.[selectedVariationIndex];

  const cardImages = useMemo(() => {
    const urls: string[] = [];
    const pushUnique = (u?: string | null) => {
      if (u && !urls.includes(u)) urls.push(u);
    };
    pushUnique(currentVariation?.image?.url);
    pushUnique(product.primary_image?.url || product.primary_image?.relative_path);
    product.gallery_images?.forEach((img) => pushUnique(img?.url || img?.relative_path));
    product.variations?.forEach((v) => pushUnique(v?.image?.url));
    return urls;
  }, [currentVariation, product]);

  useEffect(() => {
    setActiveImageIndex(0);
  }, [selectedVariationIndex]);

  useEffect(() => {
    if (isHovered || cardImages.length <= 1) return;
    const timer = setInterval(() => {
      setActiveImageIndex((prev) => (prev + 1) % cardImages.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [isHovered, cardImages.length]);

  const displayImage =
    cardImages[activeImageIndex] ||
    currentVariation?.image?.url ||
    product.primary_image?.url ||
    product.primary_image?.relative_path;

  const currentPrice = currentVariation?.price_pkr ?? product.base_price_pkr;
  const regularPrice = currentVariation?.regular_price_pkr ?? product.regular_price_pkr;
  const hasDiscount = regularPrice && regularPrice > currentPrice;

  return (
    <div
      className="group relative bg-white rounded-xl border border-gray-200/80 hover:border-brand-primary/50 hover:shadow-lg transition-all duration-300 flex flex-col overflow-hidden"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Discount / Category Badge */}
      <div className="absolute top-2 left-2 sm:top-3 sm:left-3 z-10 flex flex-col gap-1 items-start">
        {hasDiscount && (
          <span className="bg-red-500 text-white text-[9px] sm:text-[10px] font-extrabold uppercase px-1.5 sm:px-2 py-0.5 rounded shadow-sm">
            Sale
          </span>
        )}
        {product.has_prescription_support && (
          <span className="bg-brand-navy/90 text-white text-[9px] sm:text-[10px] font-semibold px-1.5 sm:px-2 py-0.5 rounded flex items-center gap-1 backdrop-blur-xs">
            <Sparkles className="w-2.5 h-2.5 text-yellow-300" />
            Rx Ready
          </span>
        )}
      </div>

      {/* Frame Image Container */}
      <Link
        href={`/product/${product.slug}`}
        className="relative w-full aspect-square overflow-hidden rounded-t-xl bg-white flex items-center justify-center cursor-pointer"
      >
        <SafeImage
          src={getOptimizedImageUrl(displayImage, { width: 600 })}
          fallbackSrc="/images/placeholder-frame.svg"
          alt={product.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="w-full h-full object-contain object-center p-2 group-hover:scale-105 transition-transform duration-300"
        />
      </Link>

      {/* Content */}
      <div className="p-2.5 sm:p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Category */}
          <div className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-0.5 sm:mb-1 truncate">
            {product.primary_category?.name || "Eyewear"}
          </div>

          {/* Title */}
          <Link href={`/product/${product.slug}`}>
            <h3 className="text-xs sm:text-sm font-bold text-gray-900 group-hover:text-brand-primary transition-colors line-clamp-1 mb-1 sm:mb-1.5">
              {product.title}
            </h3>
          </Link>

          {/* Color Swatch Dots */}
          {(product.variations?.length ?? 0) > 0 && (
            <div className="flex items-center flex-wrap gap-1 sm:gap-1.5 my-1.5 sm:my-2">
              <span className="hidden sm:inline text-[10px] text-gray-400 font-medium mr-1">Colors:</span>
              {product.variations!.slice(0, 6).map((v, idx) => {
                const isSelected = selectedVariationIndex === idx;
                const hex = getSoberSwatchColor(v.color.name, v.color.hex_code);
                return (
                  <button
                    key={v.variation_id}
                    onClick={(e) => {
                      e.preventDefault();
                      setSelectedVariationIndex(idx);
                    }}
                    title={v.color.name}
                    aria-label={`Select ${v.color.name} color`}
                    className={`w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full border transition-all ${
                      isSelected
                        ? "ring-1 ring-offset-2 ring-neutral-800 scale-105 border-white"
                        : "border-neutral-300 hover:border-neutral-500 hover:scale-105"
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                );
              })}
              {(product.variations?.length ?? 0) > 6 && (
                <span className="text-[10px] text-gray-400">+{(product.variations?.length ?? 0) - 6}</span>
              )}
            </div>
          )}
        </div>

        {/* Price & CTA */}
        <div className="pt-2.5 sm:pt-3 border-t border-gray-100 flex items-center justify-between gap-1.5 mt-1.5 sm:mt-2">
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-1.5 min-w-0">
            <span className="text-xs sm:text-base font-extrabold text-gray-900 whitespace-nowrap">
              {formatPricePKR(currentPrice)}
            </span>
            {hasDiscount && (
              <span className="text-[10px] sm:text-xs text-gray-400 line-through whitespace-nowrap">
                {formatPricePKR(regularPrice!)}
              </span>
            )}
          </div>

          <Link
            href={`/product/${product.slug}`}
            className="px-2 py-1 sm:px-3 sm:py-1.5 bg-brand-primary/10 hover:bg-brand-primary text-brand-primary hover:text-white rounded text-[11px] sm:text-xs font-bold transition-colors shrink-0"
          >
            Options
          </Link>
        </div>
      </div>
    </div>
  );
}
