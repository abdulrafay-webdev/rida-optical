import React, { Suspense } from "react";
import type { Metadata } from "next";
import StoreCatalogClient from "./StoreCatalogClient";
import { Product, Category } from "@/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop All Optical Glasses & Frames — Rida Optical Pakistan",
  description:
    "Explore our complete range of high-quality eyeglass frames, blue-cut computer glasses, transition lenses, and sunglasses with Cash on Delivery in Pakistan.",
};

async function fetchStoreData(): Promise<{ products: Product[]; categories: Category[] }> {
  const apiBase =
    process.env.NEXT_PUBLIC_API_URL || "https://rida-optical-backend.vercel.app";

  try {
    const [prodRes, catRes] = await Promise.all([
      fetch(`${apiBase}/api/v1/products?page_size=100`, { cache: "no-store" }),
      fetch(`${apiBase}/api/v1/categories`, { cache: "no-store" }),
    ]);

    const prodData = prodRes.ok ? await prodRes.json() : { items: [] };
    const catData = catRes.ok ? await catRes.json() : [];

    return {
      products: Array.isArray(prodData?.items) ? prodData.items : [],
      categories: Array.isArray(catData) ? catData : [],
    };
  } catch {
    return { products: [], categories: [] };
  }
}

export default async function StorePage() {
  const { products, categories } = await fetchStoreData();

  return (
    <Suspense
      fallback={
        <div className="min-h-screen py-20 text-center">
          <div className="w-8 h-8 border-4 border-brand-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-xs text-gray-500">Loading Optical Collection...</p>
        </div>
      }
    >
      <StoreCatalogClient
        initialProducts={products}
        categories={categories}
      />
    </Suspense>
  );
}
