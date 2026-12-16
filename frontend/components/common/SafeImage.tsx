"use client";

import React, { useState, useEffect } from "react";
import Image, { ImageProps } from "next/image";

const DEFAULT_FALLBACK = "/images/placeholder-frame.svg";

interface SafeImageProps extends Omit<ImageProps, "src"> {
  src: string;
  fallbackSrc?: string;
}

/**
 * Wrapper around Next.js Image with automatic fallback on load errors
 * and direct rendering for SVG fallback assets.
 */
export default function SafeImage({
  src,
  fallbackSrc = DEFAULT_FALLBACK,
  onError,
  alt,
  unoptimized,
  ...props
}: SafeImageProps) {
  const [imgSrc, setImgSrc] = useState<string>(src || fallbackSrc);

  useEffect(() => {
    setImgSrc(src || fallbackSrc);
  }, [src, fallbackSrc]);

  const isSvg = imgSrc.toLowerCase().endsWith(".svg");

  return (
    <Image
      {...props}
      src={imgSrc}
      alt={alt}
      unoptimized={unoptimized ?? isSvg}
      onError={(e) => {
        if (imgSrc !== fallbackSrc) {
          setImgSrc(fallbackSrc);
        }
        onError?.(e);
      }}
    />
  );
}
