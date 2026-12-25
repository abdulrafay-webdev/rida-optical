"use client";

import React from "react";

export default function FloatingWhatsApp() {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center group">
      <div className="hidden md:flex items-center bg-white text-gray-800 text-xs font-semibold py-1.5 px-3 rounded-full shadow-lg border border-gray-200 mr-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
        Chat with Optometrist
      </div>
      <a
        href="https://wa.me/923212318001?text=Hi%20Rida%20Optical,%20I%20have%20an%20inquiry%20regarding%20optical%20frames%20and%20lenses."
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="relative w-14 h-14 bg-[#25D366] hover:bg-[#1ebe5d] text-white rounded-full flex items-center justify-center shadow-xl hover:scale-105 active:scale-95 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-green-300"
      >
        {/* Official WhatsApp Icon */}
        <svg
          viewBox="0 0 32 32"
          className="w-8 h-8 fill-current"
          aria-hidden="true"
        >
          <path d="M16.004 3.2c-7.07 0-12.8 5.73-12.8 12.8 0 2.256.59 4.46 1.71 6.404L3.2 28.8l6.58-1.68a12.74 12.74 0 0 0 6.224 1.68c7.07 0 12.8-5.73 12.8-12.8s-5.73-12.8-12.8-12.8zm0 23.467a10.62 10.62 0 0 1-5.41-1.48l-.388-.23-3.904.996 1.04-3.806-.253-.392a10.62 10.62 0 0 1-1.622-5.755c0-5.884 4.787-10.67 10.67-10.67 2.85 0 5.53 1.11 7.545 3.125a10.6 10.6 0 0 1 3.126 7.545c0 5.883-4.787 10.667-10.804 10.667zm5.85-7.98c-.32-.16-1.894-.934-2.187-1.04-.293-.107-.507-.16-.72.16-.214.32-.827 1.04-1.014 1.253-.187.213-.374.24-.694.08-.32-.16-1.352-.498-2.575-1.588-.952-.85-1.595-1.898-1.782-2.218-.187-.32-.02-.493.14-.652.144-.143.32-.373.48-.56.16-.187.213-.32.32-.533.107-.213.054-.4-.026-.56-.08-.16-.72-1.734-.987-2.374-.26-.623-.524-.539-.72-.549-.187-.009-.4-.011-.614-.011s-.56.08-.854.4c-.293.32-1.12 1.094-1.12 2.667s1.147 3.094 1.307 3.307c.16.213 2.257 3.446 5.468 4.832.764.33 1.36.527 1.825.674.767.244 1.465.21 2.017.127.615-.092 1.894-.774 2.16-1.52.267-.747.267-1.387.187-1.52-.08-.133-.293-.213-.614-.373z" />
        </svg>
        <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-[#25D366] border-2 border-white"></span>
        </span>
      </a>
    </div>
  );
}
