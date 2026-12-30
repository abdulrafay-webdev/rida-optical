"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Glasses, Sun, Tag } from "lucide-react";
import { Category } from "@/types";

export default function CategoryShowcase() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const apiBase =
      process.env.NEXT_PUBLIC_API_URL || "https://rida-optical-backend.vercel.app";
    fetch(`${apiBase}/api/v1/categories`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) {
          setCategories(data);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (!loading && categories.length === 0) {
    return null;
  }

  return (
    <section className="py-16 bg-white">
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold text-brand-primary uppercase tracking-wider">
            Explore Categories
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-black mt-1">
            Specialized Vision & Eyewear Solutions
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-2">
            Choose from our optical categories tailored to your daily lifestyle and vision needs.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="h-44 rounded-2xl border border-gray-200 bg-gray-50 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat) => {
              const isSun = cat.slug.includes("sun");
              const Icon = isSun ? Sun : cat.slug.includes("eye") ? Glasses : Tag;
              const color = isSun
                ? "from-rose-500/10 to-pink-500/5"
                : "from-blue-500/10 to-brand-primary/5";
              const accent = isSun ? "text-rose-600" : "text-brand-primary";

              return (
                <Link
                  key={cat.id || cat.slug}
                  href={`/category/${cat.slug}`}
                  className="group relative rounded-2xl border border-gray-200/80 p-6 hover:border-brand-primary hover:shadow-lg transition-all duration-300 flex flex-col justify-between overflow-hidden bg-white"
                >
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${color} opacity-40 group-hover:opacity-100 transition-opacity`}
                  />

                  <div className="relative z-10 space-y-4">
                    <div className="flex items-center justify-between">
                      <div
                        className={`w-12 h-12 rounded-xl bg-white shadow-xs border border-gray-100 flex items-center justify-center ${accent} group-hover:scale-110 transition-transform`}
                      >
                        <Icon className="w-6 h-6" />
                      </div>
                      {typeof cat.product_count === "number" && (
                        <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/90 border border-gray-200/70 text-gray-700 shadow-2xs">
                          {cat.product_count} {cat.product_count === 1 ? "Product" : "Products"}
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-gray-900 group-hover:text-brand-primary transition-colors">
                        {cat.name}
                      </h3>
                      <p className="text-xs text-gray-600 mt-1.5 leading-relaxed">
                        {cat.description || `Explore genuine ${cat.name} frames with custom prescription lenses.`}
                      </p>
                    </div>
                  </div>

                  <div className="relative z-10 mt-5 pt-3 border-t border-gray-100/80 flex items-center text-xs font-bold text-brand-primary">
                    <span>Shop {cat.name}</span>
                    <span className="ml-1.5 group-hover:translate-x-1 transition-transform">→</span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
