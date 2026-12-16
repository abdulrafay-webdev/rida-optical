"use client";

import React, { useState, useEffect, useRef } from "react";
import { ProductImage } from "@/types";
import { getOptimizedImageUrl } from "@/lib/imagekit";
import SafeImage from "@/components/common/SafeImage";
import { ZoomIn, ZoomOut, RotateCcw } from "lucide-react";

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.5;

interface ProductGalleryProps {
  primaryImage: ProductImage;
  galleryImages: ProductImage[];
  activeVariationImage?: ProductImage;
  title: string;
}

export default function ProductGallery({
  primaryImage,
  galleryImages,
  activeVariationImage,
  title,
}: ProductGalleryProps) {
  const allImages: ProductImage[] = [primaryImage, ...galleryImages];
  const [selectedImage, setSelectedImage] = useState<ProductImage>(
    activeVariationImage || primaryImage
  );

  const [zoom, setZoom] = useState<number>(MIN_ZOOM);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number }>({
    x: 0,
    y: 0,
    panX: 0,
    panY: 0,
  });

  const resetZoom = () => {
    setZoom(MIN_ZOOM);
    setPan({ x: 0, y: 0 });
    setIsDragging(false);
  };

  useEffect(() => {
    if (activeVariationImage) {
      setSelectedImage(activeVariationImage);
      resetZoom();
    }
  }, [activeVariationImage]);

  const clampPan = (nextX: number, nextY: number, currentZoom: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || currentZoom <= MIN_ZOOM) {
      return { x: 0, y: 0 };
    }
    const maxX = ((currentZoom - 1) * rect.width) / 2;
    const maxY = ((currentZoom - 1) * rect.height) / 2;
    return {
      x: Math.max(-maxX, Math.min(maxX, nextX)),
      y: Math.max(-maxY, Math.min(maxY, nextY)),
    };
  };

  const handleZoomIn = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setZoom((prev) => {
      const next = Math.min(MAX_ZOOM, Number((prev + ZOOM_STEP).toFixed(1)));
      setPan((currentPan) => clampPan(currentPan.x, currentPan.y, next));
      return next;
    });
  };

  const handleZoomOut = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setZoom((prev) => {
      const next = Math.max(MIN_ZOOM, Number((prev - ZOOM_STEP).toFixed(1)));
      if (next <= MIN_ZOOM) {
        setPan({ x: 0, y: 0 });
        setIsDragging(false);
      } else {
        setPan((currentPan) => clampPan(currentPan.x, currentPan.y, next));
      }
      return next;
    });
  };

  const handleReset = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    resetZoom();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoom <= MIN_ZOOM) return;
    e.preventDefault();
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || zoom <= MIN_ZOOM) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setPan(
      clampPan(dragStartRef.current.panX + dx, dragStartRef.current.panY + dy, zoom)
    );
  };

  const handlePointerEnd = () => {
    if (isDragging) {
      setIsDragging(false);
    }
  };

  const mainImageSrc = getOptimizedImageUrl(
    selectedImage?.url || selectedImage?.relative_path || primaryImage?.url,
    { width: 1000 }
  );

  return (
    <div className="space-y-4">
      {/* Main Image Display */}
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onPointerLeave={handlePointerEnd}
        className={`relative w-full aspect-[4/3] min-h-[300px] sm:min-h-[420px] bg-neutral-50 rounded-2xl border border-gray-200/80 overflow-hidden flex items-center justify-center shadow-xs select-none ${
          zoom > MIN_ZOOM
            ? isDragging
              ? "cursor-grabbing touch-none"
              : "cursor-grab touch-none"
            : "cursor-default"
        }`}
      >
        <div
          style={{
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
          }}
          className={`relative w-full h-full origin-center ${
            isDragging ? "transition-none" : "transition-transform duration-200 ease-out"
          }`}
        >
          <SafeImage
            src={mainImageSrc}
            fallbackSrc="/images/placeholder-frame.svg"
            alt={selectedImage?.alt_text || title}
            fill
            priority
            draggable={false}
            sizes="(max-width: 768px) 100vw, 50vw"
            className="w-full h-full object-contain object-center p-4 sm:p-6 pointer-events-none"
          />
        </div>

        {/* Interactive Zoom Controls */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute bottom-3 right-3 z-20 flex items-center gap-1 bg-white/95 backdrop-blur-xs border border-gray-200 rounded-lg p-1 shadow-sm"
        >
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={zoom <= MIN_ZOOM}
            aria-label="Zoom out"
            title="Zoom out"
            className="w-7 h-7 rounded-md flex items-center justify-center text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:pointer-events-none transition-colors"
          >
            <ZoomOut className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset zoom to 1x"
            title="Reset zoom (1x)"
            className={`px-2 h-7 rounded-md text-[11px] font-bold flex items-center gap-1 transition-colors ${
              zoom > MIN_ZOOM
                ? "bg-neutral-900 text-white hover:bg-neutral-800"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            {zoom > MIN_ZOOM && <RotateCcw className="w-3 h-3" />}
            <span>{zoom}x</span>
          </button>

          <button
            type="button"
            onClick={handleZoomIn}
            disabled={zoom >= MAX_ZOOM}
            aria-label="Zoom in"
            title="Zoom in"
            className="w-7 h-7 rounded-md flex items-center justify-center text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:pointer-events-none transition-colors"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
        </div>

        {zoom > MIN_ZOOM && (
          <div className="absolute bottom-3 left-3 z-20 px-2.5 py-1 rounded-md bg-neutral-900/75 text-white text-[11px] font-medium pointer-events-none">
            Drag to pan
          </div>
        )}
      </div>

      {/* Thumbnail Carousel / Grid */}
      {allImages.length > 1 && (
        <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none">
          {allImages.map((img, idx) => {
            const isSelected = selectedImage.url === img.url;
            return (
              <button
                key={`${img.id}-${idx}`}
                type="button"
                onClick={() => {
                  setSelectedImage(img);
                  resetZoom();
                }}
                className={`relative w-20 h-20 rounded-xl bg-neutral-50 border-2 overflow-hidden shrink-0 transition-all ${
                  isSelected
                    ? "border-neutral-800 ring-1 ring-neutral-800/20 scale-105"
                    : "border-gray-200 hover:border-gray-300 opacity-75 hover:opacity-100"
                }`}
              >
                <SafeImage
                  src={getOptimizedImageUrl(img.url, { width: 160 })}
                  fallbackSrc="/images/placeholder-frame.svg"
                  alt={img.alt_text || `${title} angle ${idx + 1}`}
                  fill
                  sizes="80px"
                  className="w-full h-full object-contain object-center p-1.5"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
