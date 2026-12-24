import React from "react";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { PRODUCTS } from "@/lib/data";
import { getOptimizedImageUrl } from "@/lib/imagekit";

export default function AboutSplitSection() {
  const showcaseImage =
    PRODUCTS[0]?.gallery_images?.[0]?.url ||
    PRODUCTS[0]?.primary_image?.url ||
    "https://ridaoptical.com/wp-content/uploads/2025/07/1000424554-scaled.jpg";

  return (
    <section className="py-14 bg-white">
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 rounded-2xl overflow-hidden shadow-lg border border-gray-100">
          {/* Left Visual */}
          <div className="relative min-h-[300px] sm:min-h-[380px] bg-brand-surface overflow-hidden">
            <img
              src={getOptimizedImageUrl(showcaseImage, { width: 900, height: 700 })}
              alt="Rida Optical Eyewear Collection"
              className="w-full h-full object-cover object-center"
            />
          </div>

          {/* Right Brand Navy Content Block */}
          <div className="bg-brand-navy text-white p-8 sm:p-12 flex flex-col justify-center space-y-5">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-sky">
              About Us
            </span>
            <h2 className="text-2xl sm:text-3xl font-black leading-tight">
              Your One-Stop Optical Store for Designer Frames & Custom Lenses
            </h2>
            <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
              At Rida Optical, we combine precision prescription lens craftsmanship with modern,
              comfortable eyewear designs. Whether you need blue-cut screen protection, adaptive
              transition glasses, or classic optical frames, we deliver nationwide across Pakistan
              with Cash on Delivery.
            </p>

            <div className="flex items-start gap-2.5 text-xs text-blue-100 pt-1">
              <MapPin className="w-4 h-4 text-brand-sky shrink-0 mt-0.5" />
              <span>
                Shop No. 2, Fatima Shopping Mall, Main Kasba Colony Bus Stop, Karachi, Sindh (74700)
              </span>
            </div>

            <div className="pt-2">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white border-b-2 border-brand-sky pb-1 hover:text-brand-sky transition-colors"
              >
                <span>Our Location & Contact</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
