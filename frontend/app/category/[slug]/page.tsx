import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ProductCard from "@/components/product/ProductCard";
import { Category, Product } from "@/types";
import { Glasses, ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

interface CategoryPageProps {
  params: Promise<{
    slug: string;
  }>;
}

async function fetchCategoryAndProducts(
  slug: string
): Promise<{ category: Category | null; products: Product[] }> {
  const apiBase =
    process.env.NEXT_PUBLIC_API_URL || "https://rida-optical-backend.vercel.app";

  try {
    const [catRes, prodRes] = await Promise.all([
      fetch(`${apiBase}/api/v1/categories/${encodeURIComponent(slug)}`, { cache: "no-store" }),
      fetch(`${apiBase}/api/v1/products?category=${encodeURIComponent(slug)}&page_size=100`, {
        cache: "no-store",
      }),
    ]);

    const category = catRes.ok ? ((await catRes.json()) as Category) : null;
    const prodData = prodRes.ok ? await prodRes.json() : { items: [] };
    const products = Array.isArray(prodData?.items) ? (prodData.items as Product[]) : [];

    return { category, products };
  } catch {
    return { category: null, products: [] };
  }
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { category } = await fetchCategoryAndProducts(slug);

  if (!category) {
    return {
      title: "Category — Rida Optical",
    };
  }

  return {
    title: `${category.name} — Buy Online in Pakistan | Rida Optical`,
    description: `Shop genuine ${category.name} at Rida Optical. Custom optical prescription lenses, blue-cut coatings, and nationwide Cash on Delivery across Pakistan.`,
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const { category, products } = await fetchCategoryAndProducts(slug);

  if (!category) {
    notFound();
  }

  return (
    <div className="bg-brand-surface/40 min-h-screen py-10 sm:py-14">
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-gray-500 mb-6">
          <Link href="/" className="hover:text-brand-primary">
            Home
          </Link>
          <span>/</span>
          <Link href="/store" className="hover:text-brand-primary">
            Store
          </Link>
          <span>/</span>
          <span className="font-semibold text-gray-800">{category.name}</span>
        </nav>

        {/* Header */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 mb-8 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-brand-primary uppercase tracking-wider mb-1">
                <Glasses className="w-4 h-4" />
                <span>Category Collection</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-black">
                {category.name}
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">
                {category.description ||
                  `Explore all ${category.name} available with custom single vision, bifocal, and progressive optical lenses.`}
              </p>
            </div>
            <Link
              href="/store"
              className="inline-flex items-center gap-2 text-xs font-bold text-gray-700 hover:text-brand-primary bg-gray-100 hover:bg-gray-200/70 px-4 py-2.5 rounded-lg transition-colors self-start sm:self-center"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Frames</span>
            </Link>
          </div>
        </div>

        {/* Products Grid */}
        {products.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-16 text-center space-y-3">
            <Glasses className="w-10 h-10 text-gray-300 mx-auto" />
            <h2 className="text-base font-bold text-gray-800">
              No products in {category.name} yet
            </h2>
            <p className="text-xs text-gray-500">
              Add products to this category from the Admin Panel to see them here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
