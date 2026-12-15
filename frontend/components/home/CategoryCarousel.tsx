"use client";

import React, { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";

const CAROUSEL_CATEGORIES = [
  {
    title: "Men",
    subtitle: "Classic & Designer Frames",
    href: "/category/mens-eye-glasses",
    image: "/images/for mens coollection.jpeg",
    alt: "Men optical eyewear collection",
  },
  {
    title: "Kids",
    subtitle: "Durable & Lightweight Fits",
    href: "/category/kids-eye-glasses",
    image: "/images/kids collection.jpeg",
    alt: "Kids optical eyewear collection",
  },
  {
    title: "Females",
    subtitle: "Elegant & Trending Styles",
    href: "/category/womens-eye-glasses",
    image: "/images/women collection.jpeg",
    alt: "Females optical eyewear collection",
  },
] as const;

export default function CategoryCarousel() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scrollByCard = (direction: "left" | "right") => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const scrollAmount = Math.max(container.clientWidth * 0.75, 280);
    container.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  return (
    <section className="py-12 bg-white border-b border-gray-100">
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
              onClick={() => scrollByCard("left")}
              aria-label="Scroll categories left"
              className="w-9 h-9 rounded-full border border-gray-200 bg-white hover:bg-brand-primary hover:border-brand-primary hover:text-white text-gray-700 flex items-center justify-center transition-colors shadow-xs"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard("right")}
              aria-label="Scroll categories right"
              className="w-9 h-9 rounded-full border border-gray-200 bg-white hover:bg-brand-primary hover:border-brand-primary hover:text-white text-gray-700 flex items-center justify-center transition-colors shadow-xs"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          ref={scrollContainerRef}
          className="flex gap-4 sm:gap-6 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-2"
        >
          {CAROUSEL_CATEGORIES.map((category) => (
            <Link
              key={category.title}
              href={category.href}
              className="group relative shrink-0 w-[78%] sm:w-[47%] lg:w-[calc((100%-3rem)/3)] snap-start rounded-2xl overflow-hidden border border-gray-200/80 bg-gray-100 shadow-xs hover:shadow-lg transition-all duration-300"
            >
              <div className="relative w-full aspect-[4/5] overflow-hidden">
                <Image
                  src={category.image}
                  alt={category.alt}
                  fill
                  sizes="(max-width: 640px) 78vw, (max-width: 1024px) 47vw, 33vw"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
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
          ))}
        </div>
      </div>
    </section>
  );
}
