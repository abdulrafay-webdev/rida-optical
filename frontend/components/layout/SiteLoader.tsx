"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export default function SiteLoader() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(true);
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    setVisible(true);
    setOpening(false);

    const openTimer = setTimeout(() => setOpening(true), 550);
    const hideTimer = setTimeout(() => setVisible(false), 1250);

    return () => {
      clearTimeout(openTimer);
      clearTimeout(hideTimer);
    };
  }, [pathname]);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] overflow-hidden pointer-events-none"
      aria-label="Loading Rida Optical"
    >
      {/* Left White Curtain */}
      <div
        className={`absolute inset-y-0 left-0 w-1/2 bg-white transition-transform duration-700 ease-in-out ${
          opening ? "-translate-x-full" : "translate-x-0"
        }`}
      />

      {/* Right White Curtain */}
      <div
        className={`absolute inset-y-0 right-0 w-1/2 bg-white transition-transform duration-700 ease-in-out ${
          opening ? "translate-x-full" : "translate-x-0"
        }`}
      />

      {/* Center Logo with Gentle Zoom In/Out */}
      <div
        className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${
          opening ? "opacity-0" : "opacity-100"
        }`}
      >
        <img
          src="/images/rida-optical-logo.jpg"
          alt="Rida Optical"
          className="w-36 h-36 sm:w-44 sm:h-44 object-contain animate-[logoZoom_1.1s_ease-in-out_infinite]"
        />
      </div>

      <style jsx>{`
        @keyframes logoZoom {
          0%,
          100% {
            transform: scale(0.92);
          }
          50% {
            transform: scale(1.08);
          }
        }
      `}</style>
    </div>
  );
}
