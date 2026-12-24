"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface HeroSlide {
  id: string;
  title: string;
  ctaHref: string;
  imageUrl: string;
  imageAlt: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "mens-collection",
    title: "Men's Collection",
    ctaHref: "/category/mens-eye-glasses",
    imageUrl: "/images/for mens coollection.jpeg",
    imageAlt: "Men optical eyewear collection",
  },
  {
    id: "womens-collection",
    title: "Women's Collection",
    ctaHref: "/category/womens-eye-glasses",
    imageUrl: "/images/women collection.jpeg",
    imageAlt: "Women optical eyewear collection",
  },
  {
    id: "kids-collection",
    title: "Kids Collection",
    ctaHref: "/category/kids-eye-glasses",
    imageUrl: "/images/kids collection.jpeg",
    imageAlt: "Kids optical eyewear collection",
  },
];

export default function HeroSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const nextSlide = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  }, []);

  const prevSlide = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(nextSlide, 5000);
    return () => clearInterval(timer);
  }, [isPaused, nextSlide]);

  const activeSlide = HERO_SLIDES[activeIndex];

  return (
    <section
      className="relative w-full overflow-hidden bg-white group"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-label="Featured optical collections slider"
    >
      {/* Active Slide — full width, natural image height, zero fade/overlay */}
      <Link href={activeSlide.ctaHref} className="block w-full">
        <img
          src={activeSlide.imageUrl}
          alt={activeSlide.imageAlt}
          className="w-full h-auto block"
        />
      </Link>

      {/* Prev / Next Arrows (visible on hover) */}
      <button
        type="button"
        onClick={prevSlide}
        aria-label="Previous slide"
        className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-brand-navy/60 hover:bg-brand-primary text-white items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-md"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        type="button"
        onClick={nextSlide}
        aria-label="Next slide"
        className="hidden sm:flex absolute right-12 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-brand-navy/60 hover:bg-brand-primary text-white items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-md"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Right-Edge Vertical Pagination Dots (ShopPoint style) */}
      <div className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2 z-20 flex flex-col items-center gap-2.5">
        {HERO_SLIDES.map((slide, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={slide.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Go to slide ${idx + 1}: ${slide.title}`}
              className={`rounded-full transition-all duration-300 shadow-sm ${
                isActive
                  ? "w-2.5 h-7 bg-brand-primary"
                  : "w-2.5 h-2.5 bg-white/80 hover:bg-white border border-gray-300"
              }`}
            />
          );
        })}
      </div>
    </section>
  );
}
