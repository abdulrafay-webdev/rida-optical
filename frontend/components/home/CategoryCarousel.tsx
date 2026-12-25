"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import SafeImage from "@/components/common/SafeImage";
import {
  DEFAULT_SITE_SETTINGS,
  loadSiteSettings,
  EditableCarouselCategory,
} from "@/lib/siteSettings";
import { getHomepageSettings } from "@/lib/api";

export default function CategoryCarousel() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [categories, setCategories] = useState<EditableCarouselCategory[]>(
    DEFAULT_SITE_SETTINGS.carouselCategories
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const loaded = loadSiteSettings();
    if (loaded.carouselCategories.length > 0) {
      setCategories(loaded.carouselCategories);
    }
    getHomepageSettings()
      .then((remote) => {
        if (Array.isArray(remote?.carouselCategories) && remote.carouselCategories.length > 0) {
          setCategories(remote.carouselCategories);
        }
      })
      .catch(() => {
        // Keep cached/default categories if API is unreachable
      });
  }, []);

  const navigateToIndex = (nextIndex: number) => {
    const total = categories.length;
    const targetIndex = (nextIndex + total) % total;
    setActiveIndex(targetIndex);

    const container = scrollContainerRef.current;
    if (!container) return;
    const card = container.children[targetIndex] as HTMLElement | undefined;
    if (card && container.scrollWidth > container.clientWidth + 4) {
      container.scrollTo({
        left: card.offsetLeft,
        behavior: "smooth",
      });
    }
  };

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % categories.length;
        const container = scrollContainerRef.current;
        const card = container?.children[next] as HTMLElement | undefined;
        if (container && card && container.scrollWidth > container.clientWidth + 4) {
          container.scrollTo({
            left: card.offsetLeft,
            behavior: "smooth",
          });
        }
        return next;
      });
    }, 4500);

    return () => clearInterval(timer);
  }, [isPaused, categories.length]);

  const handleScrollSync = () => {
    const container = scrollContainerRef.current;
    if (!container || container.scrollWidth <= container.clientWidth + 4) return;
    const children = Array.from(container.children) as HTMLElement[];
    let closestIdx = 0;
    let minDist = Infinity;
    children.forEach((child, idx) => {
      const dist = Math.abs(child.offsetLeft - container.scrollLeft);
      if (dist < minDist) {
        minDist = dist;
        closestIdx = idx;
      }
    });
    setActiveIndex(closestIdx);
  };

  return (
    <section
      className="py-12 bg-white border-b border-gray-100 overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
    >
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-bold text-brand-primary uppercase tracking-wider">
              Shop By Collection
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-black mt-1">
              Eyewear For Everyone
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigateToIndex(activeIndex - 1)}
              aria-label="Scroll categories left"
              className="w-9 h-9 rounded-full border border-gray-200 bg-white hover:bg-brand-primary hover:border-brand-primary hover:text-white text-gray-700 flex items-center justify-center transition-colors shadow-xs"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigateToIndex(activeIndex + 1)}
              aria-label="Scroll categories right"
              className="w-9 h-9 rounded-full border border-gray-200 bg-white hover:bg-brand-primary hover:border-brand-primary hover:text-white text-gray-700 flex items-center justify-center transition-colors shadow-xs"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          ref={scrollContainerRef}
          onScroll={handleScrollSync}
          className="flex gap-4 sm:gap-6 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-2"
        >
          {categories.map((category, idx) => {
            const isActive = idx === activeIndex;
            return (
              <Link
                key={category.title}
                href={category.href}
                className={`group relative shrink-0 w-[78%] sm:w-[47%] lg:w-[calc((100%-3rem)/3)] snap-start rounded-2xl overflow-hidden border bg-gray-100 shadow-xs hover:shadow-lg transition-all duration-300 ${
                  isActive
                    ? "border-brand-primary/60 ring-1 ring-brand-primary/20"
                    : "border-gray-200/80"
                }`}
              >
                <div className="relative w-full aspect-square overflow-hidden bg-gray-50">
                  <SafeImage
                    src={category.image}
                    fallbackSrc="/images/placeholder-frame.svg"
                    alt={category.alt}
                    fill
                    sizes="(max-width: 640px) 78vw, (max-width: 1024px) 47vw, 33vw"
                    className="w-full h-full object-contain object-center group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex items-end justify-between gap-3 text-white">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-sky">
                        {category.subtitle}
                      </p>
                      <h3 className="text-xl sm:text-2xl font-black tracking-tight mt-0.5">
                        {category.title}
                      </h3>
                    </div>
                    <span className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-xs border border-white/25 flex items-center justify-center group-hover:bg-brand-primary group-hover:border-brand-primary transition-colors shrink-0">
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Slide Indicators */}
        <div className="mt-4 flex items-center justify-center gap-2">
          {categories.map((category, idx) => (
            <button
              key={category.title}
              type="button"
              onClick={() => navigateToIndex(idx)}
              aria-label={`View ${category.title} collection`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === activeIndex
                  ? "w-6 bg-brand-primary"
                  : "w-2 bg-gray-300 hover:bg-gray-400"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
