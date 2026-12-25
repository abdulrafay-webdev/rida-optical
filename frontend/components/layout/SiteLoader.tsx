"use client";

import React, { useEffect, useState } from "react";

export default function SiteLoader() {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFading(true), 600);
    const hideTimer = setTimeout(() => setVisible(false), 1000);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[9999] bg-white flex flex-col items-center justify-center transition-opacity duration-400 ${
        fading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      aria-label="Loading Rida Optical"
    >
      <div className="relative flex items-center justify-center">
        {/* Animated Blue Spinner Ring */}
        <div className="w-28 h-28 rounded-full border-4 border-brand-sky/40 border-t-brand-primary animate-spin" />
        {/* Brand Logo */}
        <img
          src="/images/rida-optical-logo.jpg"
          alt="Rida Optical"
          className="absolute w-16 h-16 object-contain rounded-full bg-white p-1"
        />
      </div>
      <p className="mt-4 text-xs font-extrabold tracking-widest uppercase text-brand-navy animate-pulse">
        Rida Optical
      </p>
    </div>
  );
}
