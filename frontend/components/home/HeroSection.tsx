"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, ShieldCheck, Eye } from "lucide-react";
import SafeImage from "@/components/common/SafeImage";
import { getOptimizedImageUrl } from "@/lib/imagekit";

export default function HeroSection() {
  const [videoFailed, setVideoFailed] = useState(false);

  return (
    <section className="w-full min-h-[70vh] lg:h-[70vh] relative overflow-hidden bg-gradient-to-br from-brand-surface via-white to-blue-50/60 border-b border-gray-100 flex items-center">
      {/* Background Video with static poster & error fallback */}
      {!videoFailed ? (
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          poster="/images/for men and women.jpeg"
          aria-hidden="true"
          onError={() => setVideoFailed(true)}
          className="w-full h-full object-cover absolute inset-0 z-0 pointer-events-none"
        >
          <source
            src="/videos/rida-optical-hero.mp4"
            type="video/mp4"
            onError={() => setVideoFailed(true)}
          />
        </video>
      ) : (
        <SafeImage
          src="/images/for men and women.jpeg"
          fallbackSrc="/images/placeholder-frame.svg"
          alt=""
          fill
          priority
          aria-hidden="true"
          sizes="100vw"
          className="w-full h-full object-cover object-center absolute inset-0 z-0 pointer-events-none"
        />
      )}

      {/* Subtle readability overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-white/85 via-white/75 to-white/60 z-[1] pointer-events-none"
      />

      {/* Decorative background optical blur shapes */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-brand-sky/20 rounded-full blur-3xl pointer-events-none z-0" />
      <div className="absolute -bottom-10 left-10 w-72 h-72 bg-brand-primary/10 rounded-full blur-2xl pointer-events-none z-0" />

      <div className="w-full max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 lg:py-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Text Content */}
          <div className="lg:col-span-7 space-y-4 sm:space-y-5 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-primary/10 border border-brand-primary/20 text-brand-primary text-xs font-bold tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              <span>UpTo 10% Off On All Products</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[3.25rem] font-black text-black tracking-tight leading-[1.12]">
              Discover the <span className="text-brand-primary">Perfect Frame</span> for Every Face!
            </h1>

            <p className="text-sm sm:text-base lg:text-lg text-brand-body/80 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Premium designer spectacle frames paired with custom-crafted optical prescription lenses,
              blue-cut screen protection, and fast transition technology. Delivered nationwide in Pakistan.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3.5 sm:gap-4 pt-1">
              <Link
                href="/store"
                className="w-full sm:w-auto sm:min-w-[170px] px-7 py-3.5 rounded-xl bg-brand-primary hover:bg-brand-hover text-white font-bold text-sm transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center gap-2 group"
              >
                <span>Find More</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link
                href="/category/eye-glasses"
                className="w-full sm:w-auto sm:min-w-[170px] px-7 py-3.5 rounded-xl bg-white/80 border-2 border-brand-primary text-brand-primary hover:bg-brand-primary/10 font-bold text-sm transition-colors flex items-center justify-center shadow-xs"
              >
                <span>Shop Now</span>
              </Link>
            </div>

            {/* Quick trust bullet points */}
            <div className="pt-4 border-t border-gray-200/80 flex flex-wrap items-center justify-center lg:justify-start gap-4 sm:gap-6 text-xs text-gray-600">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-brand-primary" />
                <span>100% Optical Grade Lenses</span>
              </div>
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-brand-primary" />
                <span>Free Prescription Fitting</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-brand-primary">PKR 349</span>
                <span>Nationwide COD Delivery</span>
              </div>
            </div>
          </div>

          {/* Right Hero Visual Banner Card */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-sm lg:max-w-md bg-white/95 backdrop-blur-xs rounded-2xl shadow-xl border border-gray-200/80 p-5 sm:p-6 overflow-hidden">
              <div className="absolute top-0 right-0 z-10 bg-brand-navy text-white text-[11px] font-bold px-4 py-1.5 rounded-bl-xl tracking-wider">
                FEATURED
              </div>

              <div className="relative w-full aspect-[4/3] bg-gray-50 rounded-xl overflow-hidden mb-4 flex items-center justify-center border border-gray-100">
                <SafeImage
                  src={getOptimizedImageUrl("2026/08/1000493447.jpg", { width: 600 })}
                  fallbackSrc="/images/placeholder-frame.svg"
                  alt="Maybach & Balenciaga Optical Eyewear"
                  fill
                  sizes="(max-width: 1024px) 90vw, 400px"
                  className="w-full h-full object-contain object-center p-4 hover:scale-105 transition-transform duration-500"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-brand-primary uppercase tracking-wider">
                    Optical Eyeglasses
                  </span>
                  <span className="text-xs text-green-600 font-bold bg-green-50 px-2 py-0.5 rounded">
                    In Stock
                  </span>
                </div>
                <h3 className="text-lg font-extrabold text-gray-900">
                  Maybach Premium Rimless & Designer Frames
                </h3>
                <p className="text-xs text-gray-500 line-clamp-2">
                  Precision engineered optical frames with anti-reflective coating, titanium accents, and single-vision or progressive lens compatibility.
                </p>

                <div className="pt-4 flex items-center justify-between border-t border-gray-100">
                  <div>
                    <span className="text-[10px] text-gray-400 block uppercase">Starting From</span>
                    <span className="text-xl font-black text-gray-900">Rs. 2,199</span>
                  </div>
                  <Link
                    href="/product/maybach"
                    className="px-4 py-2 bg-brand-navy hover:bg-black text-white text-xs font-bold rounded-lg transition-colors"
                  >
                    Configure Lenses
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
