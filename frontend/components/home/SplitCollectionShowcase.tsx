"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ProductCard from "@/components/product/ProductCard";
import { Product } from "@/types";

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
  bgClass = "bg-brand-surface/70",
}: SplitCollectionShowcaseProps) {
  const [items, setItems] = useState<Product[]>([]);

  useEffect(() => {
    const apiBase =
      process.env.NEXT_PUBLIC_API_URL || "https://rida-optical-backend.vercel.app";
    fetch(`${apiBase}/api/v1/products?category=${encodeURIComponent(categorySlug)}&page_size=4`, {
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.items)) {
          setItems(data.items.slice(0, 4));
        }
      })
      .catch(() => {});
  }, [categorySlug]);

  if (items.length === 0) {
    return null;
  }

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
            className="flex items-center gap-1.5 text-xs font-bold text-brand-primary hover:text-brand-hover transition-colors"
          >
            <span>Explore All</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 4-Column Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
