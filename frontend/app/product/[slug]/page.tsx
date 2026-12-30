import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Product } from "@/types";
import ProductDetailClient from "./ProductDetailClient";

export const dynamic = "force-dynamic";
export const dynamicParams = true;

interface ProductPageProps {
  params: Promise<{
    slug: string;
  }>;
}

async function resolveProduct(slug: string): Promise<Product | undefined> {
  try {
    const apiBase =
      process.env.NEXT_PUBLIC_API_URL || "https://rida-optical-backend.vercel.app";
    const res = await fetch(`${apiBase}/api/v1/products/${encodeURIComponent(slug)}`, {
      cache: "no-store",
    });
    if (!res.ok) return undefined;
    const data = await res.json();
    return data as Product;
  } catch {
    return undefined;
  }
}

async function resolveRelatedProducts(excludeId: number): Promise<Product[]> {
  try {
    const apiBase =
      process.env.NEXT_PUBLIC_API_URL || "https://rida-optical-backend.vercel.app";
    const res = await fetch(`${apiBase}/api/v1/products?page_size=5`, {
      cache: "no-store",
    });
    if (!res.ok) return [];
    const data = await res.json();
    const items = Array.isArray(data?.items) ? (data.items as Product[]) : [];
    return items.filter((p) => p.id !== excludeId).slice(0, 4);
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await resolveProduct(slug);

  if (!product) {
    return {
      title: "Product Not Found — Rida Optical",
    };
  }

  return {
    title: `${product.title} — Rida Optical Pakistan`,
    description:
      product.description?.slice(0, 160) ||
      `Buy ${product.title} online with prescription lenses, blue-cut coating, and nationwide Cash on Delivery in Pakistan.`,
    openGraph: {
      title: `${product.title} — Rida Optical`,
      description: `Buy ${product.title} online with custom prescription lenses in Pakistan.`,
      images: product.primary_image?.url
        ? [
            {
              url: product.primary_image.url,
              alt: product.title,
            },
          ]
        : [],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await resolveProduct(slug);

  if (!product) {
    notFound();
  }

  const related = await resolveRelatedProducts(product.id);

  return <ProductDetailClient product={product} relatedProducts={related} />;
}
