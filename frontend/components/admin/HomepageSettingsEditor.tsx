"use client";

import React, { useEffect, useState } from "react";
import {
  DEFAULT_SITE_SETTINGS,
  loadSiteSettings,
  saveSiteSettings,
  resetSiteSettings,
  SiteSettings,
} from "@/lib/siteSettings";
import { getHomepageSettings, updateHomepageSettings } from "@/lib/api";
import { Plus, Trash2, Save, RotateCcw, Image as ImageIcon, CheckCircle, Loader2, AlertCircle } from "lucide-react";
import ImageUploadButton from "@/components/admin/ImageUploadButton";

export default function HomepageSettingsEditor({ token }: { token: string | null }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<{ text: string; isError?: boolean } | null>(null);

  useEffect(() => {
    setSettings(loadSiteSettings());
    getHomepageSettings()
      .then((remote) => {
        if (remote && Object.keys(remote).length > 0) {
          const merged: SiteSettings = {
            carouselCategories:
              Array.isArray(remote.carouselCategories) && remote.carouselCategories.length > 0
                ? remote.carouselCategories
                : DEFAULT_SITE_SETTINGS.carouselCategories,
            lensOptions:
              Array.isArray(remote.lensOptions) && remote.lensOptions.length > 0
                ? remote.lensOptions
                : DEFAULT_SITE_SETTINGS.lensOptions,
            promoBanner: {
              ...DEFAULT_SITE_SETTINGS.promoBanner,
              ...(remote.promoBanner || {}),
            },
            aboutSection: {
              ...DEFAULT_SITE_SETTINGS.aboutSection,
              ...(remote.aboutSection || {}),
            },
            faqs:
              Array.isArray(remote.faqs) && remote.faqs.length > 0
                ? remote.faqs
                : DEFAULT_SITE_SETTINGS.faqs,
          };
          setSettings(merged);
          saveSiteSettings(merged);
        }
      })
      .catch(() => {
        // Fallback to local cache/defaults if API unreachable
      });
  }, []);

  const handleSave = async () => {
    saveSiteSettings(settings);
    if (!token) {
      setSavedNotice({ text: "Please log in again to save settings to the database.", isError: true });
      return;
    }
    setSaving(true);
    setSavedNotice(null);
    try {
      await updateHomepageSettings(token, settings);
      setSavedNotice({ text: "Homepage settings saved! Changes are now live on all devices." });
    } catch (err: any) {
      setSavedNotice({
        text: err?.message || "Failed to save settings to server.",
        isError: true,
      });
    } finally {
      setSaving(false);
      setTimeout(() => setSavedNotice(null), 5000);
    }
  };

  const handleReset = async () => {
    const defaults = resetSiteSettings();
    setSettings(defaults);
    if (token) {
      try {
        await updateHomepageSettings(token, defaults);
      } catch {
        // Ignore network error on reset fallback
      }
    }
    setSavedNotice({ text: "Reset to default Rida Optical homepage settings." });
    setTimeout(() => setSavedNotice(null), 4000);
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

  const updateLensOption = (
    index: number,
    field: "label" | "price_pkr",
    value: string | number
  ) => {
    setSettings((prev) => {
      const next = [...prev.lensOptions];
      next[index] = {
        ...next[index],
        [field]: field === "price_pkr" ? Math.max(0, Number(value) || 0) : String(value),
      };
      return { ...prev, lensOptions: next };
    });
  };

  const addLensOption = () => {
    setSettings((prev) => ({
      ...prev,
      lensOptions: [
        ...prev.lensOptions,
        {
          id: `lens-${Date.now()}`,
          label: "New Lens Option",
          price_pkr: 1500,
        },
      ],
    }));
  };

  const removeLensOption = (index: number) => {
    if (settings.lensOptions.length <= 1) return;
    setSettings((prev) => ({
      ...prev,
      lensOptions: prev.lensOptions.filter((_, idx) => idx !== index),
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
            Customize category carousel cards, promo banner, about section, and FAQs. Changes apply immediately in this browser.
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
            disabled={saving}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-primary hover:bg-brand-hover text-white text-xs font-bold transition-colors shadow-xs disabled:opacity-60"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>{saving ? "Saving..." : "Save Changes"}</span>
          </button>
        </div>
      </div>

      {savedNotice && (
        <div
          className={`flex items-center gap-2 px-4 py-3 rounded-lg border text-xs font-semibold ${
            savedNotice.isError
              ? "bg-red-50 border-red-200 text-red-800"
              : "bg-green-50 border-green-200 text-green-800"
          }`}
        >
          {savedNotice.isError ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{savedNotice.text}</span>
        </div>
      )}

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
                  className="w-full aspect-square max-w-[140px] object-contain rounded-lg border border-gray-200 bg-white"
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
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-gray-600 mb-1">Link URL</label>
                  <input
                    type="text"
                    value={item.href}
                    onChange={(e) => updateCarouselItem(idx, "href", e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-brand-primary"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-gray-600 mb-1.5">Collection Image</label>
                  <ImageUploadButton
                    token={token}
                    value={item.image}
                    folder="/rida-optical/carousel"
                    onChange={(url) => updateCarouselItem(idx, "image", url)}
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

      {/* Prescription Lens Options Editor */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-gray-900">
              Prescription Lens Options & Prices ({settings.lensOptions.length})
            </h3>
            <p className="text-[11px] text-gray-500 mt-0.5">
              Add, edit, delete, or update PKR prices for lenses shown on every product page.
            </p>
          </div>
          <button
            type="button"
            onClick={addLensOption}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand-primary/10 hover:bg-brand-primary/20 text-brand-primary text-xs font-bold transition-colors shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Lens</span>
          </button>
        </div>

        <div className="p-5 space-y-2.5">
          {settings.lensOptions.map((lens, idx) => (
            <div
              key={lens.id}
              className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-3 rounded-xl bg-slate-50 border border-gray-200/80 items-center"
            >
              <div className="sm:col-span-7">
                <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">
                  Lens Name
                </label>
                <input
                  type="text"
                  value={lens.label}
                  onChange={(e) => updateLensOption(idx, "label", e.target.value)}
                  className="w-full px-3 py-2 text-xs font-semibold rounded-lg border border-gray-300 focus:outline-none focus:border-brand-primary bg-white"
                />
              </div>
              <div className="sm:col-span-4">
                <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">
                  Price (PKR)
                </label>
                <input
                  type="number"
                  min={0}
                  step={50}
                  value={lens.price_pkr}
                  onChange={(e) => updateLensOption(idx, "price_pkr", e.target.value)}
                  className="w-full px-3 py-2 text-xs font-bold rounded-lg border border-gray-300 focus:outline-none focus:border-brand-primary bg-white"
                />
              </div>
              <div className="sm:col-span-1 flex sm:justify-end pt-3 sm:pt-4">
                <button
                  type="button"
                  onClick={() => removeLensOption(idx)}
                  disabled={settings.lensOptions.length <= 1}
                  title="Delete lens option"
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
            <label className="block text-[11px] font-bold text-gray-600 mb-1.5">Section Image</label>
            <ImageUploadButton
              token={token}
              value={settings.aboutSection.imageUrl}
              folder="/rida-optical/about"
              onChange={(url) =>
                setSettings((prev) => ({
                  ...prev,
                  aboutSection: { ...prev.aboutSection, imageUrl: url },
                }))
              }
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
