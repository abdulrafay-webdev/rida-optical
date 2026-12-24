"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "How do I order prescription glasses with my eye number?",
    a: "Open any frame product page, select your lens usage (Single Vision, Bifocal, or Progressive), pick a coating (Blue-Cut, Anti-Glare, Photochromic Transition), and enter your OD/OS prescription or send your prescription photo on WhatsApp (+92 321 2318001).",
  },
  {
    q: "What is the delivery charge and Cash on Delivery policy?",
    a: "We offer nationwide Cash on Delivery across Pakistan at a flat shipping rate of PKR 349. Orders are packed carefully and delivered to your doorstep.",
  },
  {
    q: "Do you offer Transition and Blue-Cut screen protection lenses?",
    a: "Yes! We stock 15 specialized lens coatings including Blue-Cut anti-glare for screen users, Photochromic Transition lenses that darken in sunlight, and Drive Digital coatings.",
  },
  {
    q: "How can I use the 10% discount coupon?",
    a: "Simply apply coupon code OFF10 at checkout or mention it when placing your order via WhatsApp to get 10% off eligible orders.",
  },
  {
    q: "Can I get help choosing the right frame or lens?",
    a: "Of course! Tap the floating WhatsApp button anytime to chat directly with our optical team at +92 321 2318001.",
  },
];

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="py-14 bg-brand-surface/60 border-t border-gray-100">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <span className="text-xs font-bold text-brand-primary uppercase tracking-wider">
            Have Questions?
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-1">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200/80 divide-y divide-gray-200/80 overflow-hidden shadow-xs">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={idx}>
                <button
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 px-6 py-4 text-left hover:bg-brand-surface/50 transition-colors"
                >
                  <span className="text-sm font-bold text-gray-900">{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-brand-primary shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-xs sm:text-sm text-gray-600 leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
