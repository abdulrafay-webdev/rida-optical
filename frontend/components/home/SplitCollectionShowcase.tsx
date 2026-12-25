import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ProductCard from "@/components/product/ProductCard";
import { PRODUCTS } from "@/lib/data";

interface SplitCollectionShowcaseProps {
  eyebrow: string;
  title: string;
  promoTitle?: string;
  promoSubtitle?: string;
  categorySlug: string;
  fallbackStartIndex?: number;
  reverse?: boolean;
  bgClass?: string;
}

export default function SplitCollectionShowcase({
  eyebrow,
  title,
  categorySlug,
  fallbackStartIndex = 0,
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

        {/* Clean Product Grid (no promo banner) */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
