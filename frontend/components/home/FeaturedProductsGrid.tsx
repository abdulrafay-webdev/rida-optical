"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ProductCard from "@/components/product/ProductCard";
import { PRODUCTS } from "@/lib/data";

const TABS = [
  { id: "all", label: "All Frames", href: "/store" },
  { id: "eye-glasses", label: "Eye Glasses", href: "/category/eye-glasses" },
  { id: "transition-glass", label: "Transition", href: "/category/transition-glass" },
  { id: "screen-glass", label: "Screen Glasses", href: "/category/screen-glass" },
  { id: "sunglasses", label: "Sunglasses", href: "/category/sunglasses" },
];

export default function FeaturedProductsGrid() {
  const [activeTab, setActiveTab] = useState("all");

  const activeTabObj = TABS.find((t) => t.id === activeTab) || TABS[0];

  const displayedProducts = useMemo(() => {
    if (activeTab === "all") return PRODUCTS.slice(0, 8);
    const filtered = PRODUCTS.filter(
      (p) =>
        p.primary_category?.slug === activeTab ||
        p.all_categories?.some((c) => c.slug === activeTab)
    );
    return filtered.length > 0 ? filtered.slice(0, 8) : PRODUCTS.slice(0, 8);
  }, [activeTab]);

  return (
    <section className="py-16 bg-white border-b border-gray-100">
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Header */}
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="text-xs font-bold text-brand-primary uppercase tracking-wider">
            Our Top Collections
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-1">
            Featured Eyewear & Optical Frames
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-2">
            Hand-picked bestsellers ready for single vision, bifocal, and progressive prescription lenses.
          </p>
        </div>

        {/* Centered Horizontal Tabs (ShopPoint style with blue underline) */}
        <div className="flex items-center justify-center flex-wrap gap-2 sm:gap-6 border-b border-gray-200 mb-10">
          {TABS.map((tab) => {
            const isActive = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`pb-3 px-2 text-xs sm:text-sm font-bold transition-colors relative ${
                  isActive
                    ? "text-brand-primary"
                    : "text-gray-500 hover:text-gray-900"
                }`}
              >
                {tab.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-brand-primary rounded-full" />
                )}
              </button>
            );
          })}
        </div>

        {/* 2-col mobile / 3-col tablet / 4-col desktop product grid */}
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {displayedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {/* Centered View All Button */}
        <div className="mt-10 text-center">
          <Link
            href={activeTabObj.href}
            className="inline-flex items-center gap-2 px-8 py-3 rounded-md bg-brand-navy hover:bg-brand-primary text-white font-bold text-xs uppercase tracking-wider transition-colors shadow-sm"
          >
            <span>View All {activeTab === "all" ? `(${PRODUCTS.length})` : activeTabObj.label}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
