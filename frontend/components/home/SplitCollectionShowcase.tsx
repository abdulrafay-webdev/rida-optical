import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ProductCard from "@/components/product/ProductCard";
import { PRODUCTS } from "@/lib/data";
import { getOptimizedImageUrl } from "@/lib/imagekit";

interface SplitCollectionShowcaseProps {
  eyebrow: string;
  title: string;
  promoTitle: string;
  promoSubtitle: string;
  categorySlug: string;
  fallbackStartIndex?: number;
  reverse?: boolean;
  bgClass?: string;
}

export default function SplitCollectionShowcase({
  eyebrow,
  title,
  promoTitle,
  promoSubtitle,
  categorySlug,
  fallbackStartIndex = 0,
  reverse = false,
  bgClass = "bg-brand-surface/70",
}: SplitCollectionShowcaseProps) {
  const matched = PRODUCTS.filter(
    (p) =>
      p.primary_category?.slug === categorySlug ||
      p.all_categories?.some((c) => c.slug === categorySlug)
  );

  const items =
    matched.length >= 4
      ? matched.slice(0, 4)
      : PRODUCTS.slice(fallbackStartIndex, fallbackStartIndex + 4);

  const promoImage = items[0]?.primary_image?.url || PRODUCTS[0]?.primary_image?.url;

  return (
    <section className={`py-14 sm:py-16 ${bgClass} border-b border-gray-100`}>
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold text-brand-primary uppercase tracking-wider">
              {eyebrow}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-1">
              {title}
            </h2>
          </div>

          <Link
            href={`/category/${categorySlug}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-primary hover:text-brand-hover border border-brand-primary/30 hover:border-brand-primary bg-white px-4 py-2 rounded-md transition-all shrink-0"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* ShopPoint-style Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Promo Banner Card */}
          <div
            className={`lg:col-span-5 ${reverse ? "lg:order-2" : "lg:order-1"}`}
          >
            <Link
              href={`/category/${categorySlug}`}
              className="group relative flex flex-col justify-between h-full min-h-[360px] rounded-2xl overflow-hidden bg-gradient-to-br from-brand-navy via-[#1d4e89] to-brand-primary text-white p-7 sm:p-8 shadow-md hover:shadow-xl transition-all"
            >
              {/* Background product visual */}
              {promoImage && (
                <img
                  src={getOptimizedImageUrl(promoImage, { width: 800, height: 800 })}
                  alt={promoTitle}
                  className="absolute inset-0 w-full h-full object-cover opacity-20 group-hover:scale-105 transition-transform duration-500"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/95 via-brand-navy/60 to-transparent" />

              <div className="relative z-10">
                <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-brand-sky text-[10px] font-extrabold uppercase tracking-widest border border-white/20">
                  {eyebrow}
                </span>
              </div>

              <div className="relative z-10 space-y-3 mt-16">
                <h3 className="text-2xl sm:text-3xl font-black leading-tight tracking-tight">
                  {promoTitle}
                </h3>
                <p className="text-xs sm:text-sm text-blue-100 leading-relaxed max-w-sm">
                  {promoSubtitle}
                </p>
                <div className="pt-2">
                  <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-white text-brand-navy group-hover:bg-brand-sky font-bold text-xs uppercase tracking-wider transition-colors">
                    <span>Shop Collection</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </div>
            </Link>
          </div>

          {/* 2x2 Product Grid */}
          <div
            className={`lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5 ${
              reverse ? "lg:order-1" : "lg:order-2"
            }`}
          >
            {items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
