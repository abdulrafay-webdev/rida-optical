"use client";

import React, { useEffect, useState } from "react";
import {
  DEFAULT_SITE_SETTINGS,
  loadSiteSettings,
  saveSiteSettings,
  resetSiteSettings,
  SiteSettings,
} from "@/lib/siteSettings";
import { Plus, Trash2, Save, RotateCcw, Image as ImageIcon, CheckCircle } from "lucide-react";

export default function HomepageSettingsEditor() {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    setSettings(loadSiteSettings());
  }, []);

  const handleSave = () => {
    saveSiteSettings(settings);
    setSavedNotice("Homepage settings saved! Open the storefront to preview changes.");
    setTimeout(() => setSavedNotice(null), 4000);
  };

  const handleReset = () => {
    const defaults = resetSiteSettings();
    setSettings(defaults);
    setSavedNotice("Reset to default Rida Optical homepage settings.");
    setTimeout(() => setSavedNotice(null), 4000);
  };

  const updateSlide = (index: number, field: keyof SiteSettings["heroSlides"][number], value: string) => {
    setSettings((prev) => {
      const next = [...prev.heroSlides];
      next[index] = { ...next[index], [field]: value };
      return { ...prev, heroSlides: next };
    });
  };

  const addSlide = () => {
    setSettings((prev) => ({
      ...prev,
      heroSlides: [
        ...prev.heroSlides,
        {
          id: `slide-${Date.now()}`,
          title: "New Slide",
          ctaHref: "/store",
          imageUrl: "/images/for mens coollection.jpeg",
          imageAlt: "Rida Optical banner",
        },
      ],
    }));
  };

  const removeSlide = (index: number) => {
    if (settings.heroSlides.length <= 1) return;
    setSettings((prev) => ({
      ...prev,
      heroSlides: prev.heroSlides.filter((_, idx) => idx !== index),
    }));
  };

  const updateCarouselItem = (
    index: number,
    field: keyof SiteSettings["carouselCategories"][number],
    value: string
  ) => {
    setSettings((prev) => {
      const next = [...prev.carouselCategories];
      next[index] = { ...next[index], [field]: value };
      return { ...prev, carouselCategories: next };
    });
  };

  const addCarouselItem = () => {
    setSettings((prev) => ({
      ...prev,
      carouselCategories: [
        ...prev.carouselCategories,
        {
          title: "New Collection",
          subtitle: "Featured Eyewear",
          href: "/store",
          image: "/images/for mens coollection.jpeg",
          alt: "Eyewear collection",
        },
      ],
    }));
  };

  const removeCarouselItem = (index: number) => {
    if (settings.carouselCategories.length <= 1) return;
    setSettings((prev) => ({
      ...prev,
      carouselCategories: prev.carouselCategories.filter((_, idx) => idx !== index),
    }));
  };

  const updateFaq = (index: number, field: "q" | "a", value: string) => {
    setSettings((prev) => {
      const next = [...prev.faqs];
      next[index] = { ...next[index], [field]: value };
      return { ...prev, faqs: next };
    });
  };

  const addFaq = () => {
    setSettings((prev) => ({
      ...prev,
      faqs: [...prev.faqs, { q: "New question?", a: "Answer goes here." }],
    }));
  };

  const removeFaq = (index: number) => {
    if (settings.faqs.length <= 1) return;
    setSettings((prev) => ({
      ...prev,
      faqs: prev.faqs.filter((_, idx) => idx !== index),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
        <div>
          <h2 className="text-lg font-extrabold text-gray-900">Homepage & Storefront Editor</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Customize hero slider banners, promo banner, about section, and FAQs. Changes apply immediately in this browser.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 text-xs font-bold transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-primary hover:bg-brand-hover text-white text-xs font-bold transition-colors shadow-xs"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Changes</span>
          </button>
        </div>
      </div>

      {savedNotice && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-green-50 border border-green-200 text-green-800 text-xs font-semibold">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Hero Slider Section */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-brand-primary" />
            <h3 className="text-sm font-extrabold text-gray-900">Hero Slider Images ({settings.heroSlides.length})</h3>
          </div>
          <button
            type="button"
            onClick={addSlide}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand-primary/10 hover:bg-brand-primary/20 text-brand-primary text-xs font-bold transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Slide</span>
          </button>
        </div>

        <div className="p-5 space-y-4">
          {settings.heroSlides.map((slide, idx) => (
            <div
              key={slide.id}
              className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 rounded-xl bg-slate-50 border border-gray-200/80 items-start"
            >
              <div className="md:col-span-3">
                <img
                  src={slide.imageUrl}
                  alt={slide.imageAlt}
                  className="w-full h-24 object-cover rounded-lg border border-gray-200 bg-white"
                />
              </div>
              <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-gray-600 mb-1">Title</label>
                  <input
                    type="text"
                    value={slide.title}
                    onChange={(e) => updateSlide(idx, "title", e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-brand-primary"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-600 mb-1">Link URL</label>
                  <input
                    type="text"
                    value={slide.ctaHref}
                    onChange={(e) => updateSlide(idx, "ctaHref", e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-brand-primary"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-gray-600 mb-1">Image URL or /images/... path</label>
                  <input
                    type="text"
                    value={slide.imageUrl}
                    onChange={(e) => updateSlide(idx, "imageUrl", e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-brand-primary"
                  />
                </div>
              </div>
              <div className="md:col-span-1 flex md:justify-end">
                <button
                  type="button"
                  onClick={() => removeSlide(idx)}
                  disabled={settings.heroSlides.length <= 1}
                  title="Remove slide"
                  className="p-2 rounded-lg text-red-500 hover:bg-red-50 disabled:opacity-30 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Category Carousel Section */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-brand-primary" />
            <h3 className="text-sm font-extrabold text-gray-900">
              Category Carousel Cards ({settings.carouselCategories.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={addCarouselItem}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand-primary/10 hover:bg-brand-primary/20 text-brand-primary text-xs font-bold transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Card</span>
          </button>
        </div>

        <div className="p-5 space-y-4">
          {settings.carouselCategories.map((item, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 rounded-xl bg-slate-50 border border-gray-200/80 items-start"
            >
              <div className="md:col-span-3">
                <img
                  src={item.image}
                  alt={item.alt}
                  className="w-full h-24 object-cover rounded-lg border border-gray-200 bg-white"
                />
              </div>
              <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-gray-600 mb-1">Title</label>
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) => updateCarouselItem(idx, "title", e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-brand-primary"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-600 mb-1">Subtitle</label>
                  <input
                    type="text"
                    value={item.subtitle}
                    onChange={(e) => updateCarouselItem(idx, "subtitle", e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-brand-primary"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-600 mb-1">Link URL</label>
                  <input
                    type="text"
                    value={item.href}
                    onChange={(e) => updateCarouselItem(idx, "href", e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-brand-primary"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-600 mb-1">Image URL or /images/... path</label>
                  <input
                    type="text"
                    value={item.image}
                    onChange={(e) => updateCarouselItem(idx, "image", e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-brand-primary"
                  />
                </div>
              </div>
              <div className="md:col-span-1 flex md:justify-end">
                <button
                  type="button"
                  onClick={() => removeCarouselItem(idx)}
                  disabled={settings.carouselCategories.length <= 1}
                  title="Remove card"
                  className="p-2 rounded-lg text-red-500 hover:bg-red-50 disabled:opacity-30 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Promo Banner Settings */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-xs p-5 space-y-4">
        <h3 className="text-sm font-extrabold text-gray-900">Promo Banner</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-bold text-gray-600 mb-1">Banner Title</label>
            <input
              type="text"
              value={settings.promoBanner.title}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  promoBanner: { ...prev.promoBanner, title: e.target.value },
                }))
              }
              className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-brand-primary"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-bold text-gray-600 mb-1">Subtitle</label>
            <textarea
              rows={2}
              value={settings.promoBanner.subtitle}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  promoBanner: { ...prev.promoBanner, subtitle: e.target.value },
                }))
              }
              className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-brand-primary"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-gray-600 mb-1">Coupon Code</label>
            <input
              type="text"
              value={settings.promoBanner.couponCode}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  promoBanner: { ...prev.promoBanner, couponCode: e.target.value },
                }))
              }
              className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-brand-primary font-mono"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-gray-600 mb-1">Button Link</label>
            <input
              type="text"
              value={settings.promoBanner.ctaHref}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  promoBanner: { ...prev.promoBanner, ctaHref: e.target.value },
                }))
              }
              className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-brand-primary"
            />
          </div>
        </div>
      </div>

      {/* About Section Settings */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-xs p-5 space-y-4">
        <h3 className="text-sm font-extrabold text-gray-900">About Us Split Section</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-bold text-gray-600 mb-1">Heading</label>
            <input
              type="text"
              value={settings.aboutSection.title}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  aboutSection: { ...prev.aboutSection, title: e.target.value },
                }))
              }
              className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-brand-primary"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-gray-600 mb-1">Image URL</label>
            <input
              type="text"
              value={settings.aboutSection.imageUrl}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  aboutSection: { ...prev.aboutSection, imageUrl: e.target.value },
                }))
              }
              className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-brand-primary"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-bold text-gray-600 mb-1">Description</label>
            <textarea
              rows={3}
              value={settings.aboutSection.description}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  aboutSection: { ...prev.aboutSection, description: e.target.value },
                }))
              }
              className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-brand-primary"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-bold text-gray-600 mb-1">Store Address</label>
            <input
              type="text"
              value={settings.aboutSection.address}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  aboutSection: { ...prev.aboutSection, address: e.target.value },
                }))
              }
              className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-brand-primary"
            />
          </div>
        </div>
      </div>

      {/* FAQs Editor */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-gray-900">Homepage FAQs ({settings.faqs.length})</h3>
          <button
            type="button"
            onClick={addFaq}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand-primary/10 hover:bg-brand-primary/20 text-brand-primary text-xs font-bold transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add FAQ</span>
          </button>
        </div>
        <div className="p-5 space-y-3">
          {settings.faqs.map((item, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-gray-200/80 space-y-2 relative">
              <div className="flex items-start gap-2">
                <input
                  type="text"
                  value={item.q}
                  onChange={(e) => updateFaq(idx, "q", e.target.value)}
                  className="flex-1 px-3 py-2 text-xs font-bold rounded-lg border border-gray-300 focus:outline-none focus:border-brand-primary"
                  placeholder="Question"
                />
                <button
                  type="button"
                  onClick={() => removeFaq(idx)}
                  disabled={settings.faqs.length <= 1}
                  className="p-2 rounded-lg text-red-500 hover:bg-red-50 disabled:opacity-30"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <textarea
                rows={2}
                value={item.a}
                onChange={(e) => updateFaq(idx, "a", e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-brand-primary"
                placeholder="Answer"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
