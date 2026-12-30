"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Glasses } from "lucide-react";
import ProductCard from "@/components/product/ProductCard";
import { Product } from "@/types";

export default function FeaturedProductsGrid() {
  // Show 8 featured products on homepage, fetched live from backend API
  const [featured, setFeatured] = useState<Product[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);

  useEffect(() => {
    const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
    fetch(`${apiBase}/api/v1/products?page_size=8`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.items) && data.items.length > 0) {
          setFeatured(data.items);
          if (typeof data?.meta?.total === "number") {
            setTotalCount(data.meta.total);
          }
        }
      })
      .catch(() => {
        // Keep static fallback if API is unreachable
      });
  }, []);

  return (
    <section className="py-16 bg-brand-surface/60 border-y border-gray-100">
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-brand-primary uppercase tracking-wider">
              <Glasses className="w-4 h-4" />
              <span>Catalog Showcase</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-black mt-1">
              Featured Eyewear & Optical Frames
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Hand-picked bestsellers ready for single vision, bifocal, and progressive prescription lenses.
            </p>
          </div>

          <Link
            href="/store"
            className="flex items-center gap-2 text-xs font-bold text-brand-primary hover:text-brand-hover bg-white px-4 py-2 rounded-lg border border-gray-200 shadow-xs hover:shadow-sm transition-all"
          >
            <span>View All ({totalCount}) Frames</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 4-column product grid */}
        {featured.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-80 bg-white rounded-2xl border border-gray-200 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {/* Bottom CTA */}
        <div className="mt-12 text-center">
          <Link
            href="/store"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-lg bg-brand-navy hover:bg-black text-white font-bold text-xs uppercase tracking-wider transition-colors shadow-sm"
          >
            <span>Browse Complete Optical Collection</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
