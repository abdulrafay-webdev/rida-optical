"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, ShieldCheck, Eye } from "lucide-react";
import SafeImage from "@/components/common/SafeImage";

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
        <div className="max-w-2xl mx-auto lg:mx-0">
          {/* Text Content */}
          <div className="space-y-4 sm:space-y-5 text-center lg:text-left">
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
        </div>
      </div>
    </section>
  );
}
