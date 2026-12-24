"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";

interface HeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  imageUrl: string;
  imageAlt: string;
  overlayClass: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "mens-collection",
    eyebrow: "Rida Optical • Men's Collection",
    title: "Classic & Designer Frames for Men",
    subtitle:
      "Premium spectacle frames paired with custom-crafted prescription lenses, blue-cut protection, and nationwide COD delivery.",
    ctaLabel: "Shop Men",
    ctaHref: "/category/mens-eye-glasses",
    secondaryLabel: "Explore All",
    secondaryHref: "/store",
    imageUrl: "/images/for mens coollection.jpeg",
    imageAlt: "Men optical eyewear collection",
    overlayClass: "from-brand-navy/90 via-brand-navy/60 to-brand-primary/20",
  },
  {
    id: "womens-collection",
    eyebrow: "Rida Optical • Women's Collection",
    title: "Elegant & Trending Styles for Women",
    subtitle:
      "Refined acetate, metal, and rimless frames designed for everyday comfort, style, and crystal-clear prescription vision.",
    ctaLabel: "Shop Women",
    ctaHref: "/category/womens-eye-glasses",
    secondaryLabel: "View Catalog",
    secondaryHref: "/store",
    imageUrl: "/images/women collection.jpeg",
    imageAlt: "Women optical eyewear collection",
    overlayClass: "from-[#0c2340]/90 via-brand-navy/60 to-brand-primary/20",
  },
  {
    id: "kids-collection",
    eyebrow: "Rida Optical • Kids Collection",
    title: "Durable & Lightweight Fits for Kids",
    subtitle:
      "Flexible, impact-resistant eyewear crafted for active kids with anti-glare and blue-cut screen protection lenses.",
    ctaLabel: "Shop Kids",
    ctaHref: "/category/kids-eye-glasses",
    secondaryLabel: "View Offers",
    secondaryHref: "/category/transition-glass",
    imageUrl: "/images/kids collection.jpeg",
    imageAlt: "Kids optical eyewear collection",
    overlayClass: "from-brand-navy/90 via-[#005a94]/60 to-brand-primary/20",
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

  return (
    <section
      className="relative w-full h-[460px] sm:h-[580px] lg:h-[78vh] max-h-[820px] min-h-[420px] overflow-hidden bg-brand-navy group"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-label="Featured optical collections slider"
    >
      {/* Slides */}
      {HERO_SLIDES.map((slide, idx) => {
        const isActive = idx === activeIndex;
        return (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
              isActive ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
            }`}
          >
            {/* Blurred Ambient Background Layer (fills wide screens cleanly) */}
            <img
              src={slide.imageUrl}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover object-center blur-2xl scale-110 opacity-45"
            />

            {/* Main Foreground Image (100% fully visible, never cropped) */}
            <img
              src={slide.imageUrl}
              alt={slide.imageAlt}
              className="relative z-[1] w-full h-full object-contain object-center sm:object-right lg:pr-16"
            />

            {/* Blue Gradient Overlay (keeps client blue theme & text readability) */}
            <div className={`absolute inset-0 z-[2] bg-gradient-to-r ${slide.overlayClass}`} />

            {/* Slide Content */}
            <div className="relative z-10 h-full max-w-container mx-auto px-4 sm:px-6 lg:px-8 flex items-center">
              <div className="max-w-xl space-y-4 sm:space-y-5 text-white">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/25 backdrop-blur-xs text-brand-sky text-[11px] font-bold uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
                  <span>{slide.eyebrow}</span>
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.15] text-white">
                  {slide.title}
                </h1>

                <p className="text-sm sm:text-base text-blue-50/90 leading-relaxed max-w-lg">
                  {slide.subtitle}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    href={slide.ctaHref}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-brand-primary hover:bg-brand-hover text-white font-bold text-xs sm:text-sm uppercase tracking-wide transition-all shadow-lg hover:shadow-xl"
                  >
                    <span>{slide.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  <Link
                    href={slide.secondaryHref}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-white/10 hover:bg-white/20 border border-white/40 text-white font-bold text-xs sm:text-sm uppercase tracking-wide transition-all backdrop-blur-xs"
                  >
                    <span>{slide.secondaryLabel}</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Prev / Next Arrows (visible on hover) */}
      <button
        onClick={prevSlide}
        aria-label="Previous slide"
        className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/15 hover:bg-brand-primary text-white border border-white/25 backdrop-blur-xs items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        onClick={nextSlide}
        aria-label="Next slide"
        className="hidden sm:flex absolute right-12 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/15 hover:bg-brand-primary text-white border border-white/25 backdrop-blur-xs items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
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
              onClick={() => setActiveIndex(idx)}
              aria-label={`Go to slide ${idx + 1}: ${slide.title}`}
              className={`rounded-full transition-all duration-300 ${
                isActive
                  ? "w-2.5 h-7 bg-white shadow-md"
                  : "w-2.5 h-2.5 bg-white/45 hover:bg-white/80"
              }`}
            />
          );
        })}
      </div>

      {/* Bottom Slide Counter Strip */}
      <div className="absolute bottom-4 left-4 sm:left-6 z-20 flex items-center gap-2 text-[11px] font-bold text-white/80 bg-black/25 backdrop-blur-xs px-3 py-1 rounded-full">
        <span>0{activeIndex + 1}</span>
        <span className="w-4 h-px bg-white/40" />
        <span>0{HERO_SLIDES.length}</span>
      </div>
    </section>
  );
}
