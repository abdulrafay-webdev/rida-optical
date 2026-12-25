"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface HeroVideoSlide {
  id: string;
  title: string;
  videoUrl: string;
}

const HERO_VIDEOS: HeroVideoSlide[] = [
  {
    id: "first-video",
    title: "Rida Optical Showcase 1",
    videoUrl: "/videos/first.mp4",
  },
  {
    id: "second-video",
    title: "Rida Optical Showcase 2",
    videoUrl: "/videos/second.mp4",
  },
];

export default function HeroSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const nextSlide = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % HERO_VIDEOS.length);
  }, []);

  const prevSlide = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + HERO_VIDEOS.length) % HERO_VIDEOS.length);
  }, []);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.currentTime = 0;
    const playPromise = el.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Autoplay may be blocked in some browsers until user interaction
      });
    }
  }, [activeIndex]);

  const activeSlide = HERO_VIDEOS[activeIndex];

  return (
    <section
      className="relative w-full overflow-hidden bg-black group"
      aria-label="Featured optical videos slider"
    >
      {/* Active Video Slide — full width, natural video height, zero fade/overlay */}
      <video
        ref={videoRef}
        key={activeSlide.videoUrl}
        src={activeSlide.videoUrl}
        autoPlay
        muted
        playsInline
        preload="auto"
        onEnded={nextSlide}
        className="w-full h-auto min-h-[220px] sm:min-h-[360px] block bg-black"
      />

      {/* Prev / Next Arrows */}
      <button
        type="button"
        onClick={prevSlide}
        aria-label="Previous video"
        className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-brand-navy/70 hover:bg-brand-primary text-white items-center justify-center opacity-80 hover:opacity-100 transition-all shadow-md"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        type="button"
        onClick={nextSlide}
        aria-label="Next video"
        className="hidden sm:flex absolute right-12 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-brand-navy/70 hover:bg-brand-primary text-white items-center justify-center opacity-80 hover:opacity-100 transition-all shadow-md"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Right-Edge Vertical Pagination Dots (ShopPoint style) */}
      <div className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2 z-20 flex flex-col items-center gap-2.5">
        {HERO_VIDEOS.map((slide, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={slide.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Play video ${idx + 1}: ${slide.title}`}
              className={`rounded-full transition-all duration-300 shadow-sm ${
                isActive
                  ? "w-2.5 h-7 bg-brand-primary"
                  : "w-2.5 h-2.5 bg-white/80 hover:bg-white border border-gray-300"
              }`}
            />
          );
        })}
      </div>
    </section>
  );
}
