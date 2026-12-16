"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Product } from "@/types";
import { formatPricePKR } from "@/lib/utils";
import { getOptimizedImageUrl } from "@/lib/imagekit";
import { Minus, Plus, RotateCcw, Sparkles } from "lucide-react";

const MIN_ZOOM = 1;
const MAX_ZOOM = 2.5;
const ZOOM_STEP = 0.5;
const FALLBACK_IMAGE = "/images/placeholder-frame.svg";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const [selectedVariationIndex, setSelectedVariationIndex] = useState<number>(0);
  const [isHovered, setIsHovered] = useState(false);
  const [erroredSrc, setErroredSrc] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(MIN_ZOOM);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const imageBoxRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number }>({
    x: 0,
    y: 0,
    panX: 0,
    panY: 0,
  });

  const currentVariation = product.variations?.[selectedVariationIndex];
  
  // Decide which image to show:
  // If variation is selected, show its image; else fallback to primary_image
  const displayImage =
    currentVariation?.image?.url ||
    (isHovered && product.gallery_images?.[0]?.url) ||
    product.primary_image?.url ||
    product.primary_image?.relative_path;

  const optimizedSrc = getOptimizedImageUrl(displayImage, { width: 600 });
  const activeImageSrc = erroredSrc === optimizedSrc ? FALLBACK_IMAGE : optimizedSrc;

  const resetZoom = () => {
    setZoom(MIN_ZOOM);
    setPan({ x: 0, y: 0 });
    setIsDragging(false);
  };

  const clampPan = (nextX: number, nextY: number, scale: number) => {
    const box = imageBoxRef.current;
    if (!box || scale <= 1) return { x: 0, y: 0 };
    const maxX = ((scale - 1) * box.clientWidth) / 2;
    const maxY = ((scale - 1) * box.clientHeight) / 2;
    return {
      x: Math.max(-maxX, Math.min(maxX, nextX)),
      y: Math.max(-maxY, Math.min(maxY, nextY)),
    };
  };

  const handleZoomIn = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setZoom((prev) => {
      const next = Math.min(MAX_ZOOM, Number((prev + ZOOM_STEP).toFixed(1)));
      setPan((p) => clampPan(p.x, p.y, next));
      return next;
    });
  };

  const handleZoomOut = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setZoom((prev) => {
      const next = Math.max(MIN_ZOOM, Number((prev - ZOOM_STEP).toFixed(1)));
      if (next <= MIN_ZOOM) {
        setPan({ x: 0, y: 0 });
      } else {
        setPan((p) => clampPan(p.x, p.y, next));
      }
      return next;
    });
  };

  const handleResetZoom = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    resetZoom();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoom <= MIN_ZOOM) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || zoom <= MIN_ZOOM) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setPan(clampPan(dragStartRef.current.panX + dx, dragStartRef.current.panY + dy, zoom));
  };

  const handlePointerUpOrCancel = () => {
    if (isDragging) {
      setIsDragging(false);
    }
  };

  const currentPrice = currentVariation?.price_pkr ?? product.base_price_pkr;
  const regularPrice = currentVariation?.regular_price_pkr ?? product.regular_price_pkr;
  const hasDiscount = regularPrice && regularPrice > currentPrice;

  return (
    <div
      className="group relative bg-white rounded-xl border border-gray-200/80 hover:border-brand-primary/50 hover:shadow-lg transition-all duration-300 flex flex-col overflow-hidden"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        resetZoom();
      }}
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
      <div
        ref={imageBoxRef}
        onMouseLeave={resetZoom}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        className={`relative w-full aspect-[4/3] overflow-hidden rounded-t-xl bg-slate-50 p-2.5 sm:p-3 flex items-center justify-center ${
          zoom > MIN_ZOOM
            ? isDragging
              ? "cursor-grabbing select-none touch-none"
              : "cursor-grab select-none touch-none"
            : "cursor-pointer"
        }`}
      >
        <Link
          href={`/product/${product.slug}`}
          onClick={(e) => {
            if (zoom > MIN_ZOOM) {
              e.preventDefault();
            }
          }}
          aria-label={product.title}
          className="relative w-full h-full block"
        >
          <Image
            src={activeImageSrc}
            alt={product.title}
            fill
            draggable={false}
            onError={() => setErroredSrc(optimizedSrc)}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            }}
            className={`w-full h-full object-contain object-center origin-center ${
              isDragging ? "transition-none" : "transition-transform duration-200"
            }`}
          />
        </Link>

        {/* Compact Zoom Controls */}
        <div
          className="absolute bottom-2 right-2 z-20 flex items-center gap-1 rounded-lg bg-white/90 backdrop-blur-xs border border-gray-200/90 p-0.5 shadow-sm"
          onPointerDown={(e) => e.stopPropagation()}
        >
          {zoom > MIN_ZOOM && (
            <button
              type="button"
              onClick={handleResetZoom}
              title="Reset zoom"
              aria-label="Reset zoom"
              className="h-6 px-1.5 rounded text-[10px] font-bold text-gray-700 hover:bg-gray-100 hover:text-brand-primary flex items-center gap-0.5 transition-colors"
            >
              <RotateCcw className="w-2.5 h-2.5" />
              <span>1x</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={zoom <= MIN_ZOOM}
            title="Zoom out"
            aria-label="Zoom out"
            className="w-6 h-6 rounded flex items-center justify-center text-gray-700 hover:bg-gray-100 hover:text-brand-primary disabled:opacity-40 disabled:pointer-events-none transition-colors"
          >
            <Minus className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={handleZoomIn}
            disabled={zoom >= MAX_ZOOM}
            title="Zoom in"
            aria-label="Zoom in"
            className="w-6 h-6 rounded flex items-center justify-center text-gray-700 hover:bg-gray-100 hover:text-brand-primary disabled:opacity-40 disabled:pointer-events-none transition-colors"
          >
            <Plus className="w-3 h-3" />
          </button>
        </div>
      </div>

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
          {product.variations.length > 0 && (
            <div className="flex items-center flex-wrap gap-1 sm:gap-1.5 my-1.5 sm:my-2">
              <span className="hidden sm:inline text-[10px] text-gray-400 font-medium mr-1">Colors:</span>
              {product.variations.slice(0, 6).map((v, idx) => {
                const isSelected = selectedVariationIndex === idx;
                const hex = v.color.hex_code || "#333333";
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
                        ? "ring-2 ring-brand-primary ring-offset-1 scale-110 border-white"
                        : "border-gray-300 hover:scale-105"
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                );
              })}
              {product.variations.length > 6 && (
                <span className="text-[10px] text-gray-400">+{product.variations.length - 6}</span>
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
