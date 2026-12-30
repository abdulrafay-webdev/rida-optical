"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import SafeImage from "@/components/common/SafeImage";
import { usePathname } from "next/navigation";
import {
  ShoppingBag,
  Search,
  Menu,
  X,
  MessageCircle,
  ChevronDown,
  Tag,
} from "lucide-react";
import { useCartStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Category } from "@/types";

const STATIC_NAV_BEFORE = [
  { label: "Home", href: "/" },
  { label: "All Glasses", href: "/store" },
];

const STATIC_NAV_AFTER = [
  { label: "Reviews", href: "/review-gallery" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

const FALLBACK_CATEGORIES: Category[] = [
  { id: 1, name: "Men", slug: "men", parent_id: null, description: "" },
  { id: 2, name: "Women", slug: "women", parent_id: null, description: "" },
  { id: 3, name: "Kids", slug: "kids", parent_id: null, description: "" },
  { id: 4, name: "Sunglasses", slug: "sunglasses", parent_id: null, description: "" },
  { id: 5, name: "Transition Glasses", slug: "transition-glasses", parent_id: null, description: "" },
];

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileCatsOpen, setMobileCatsOpen] = useState(false);
  const [catDropdownOpen, setCatDropdownOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>(FALLBACK_CATEGORIES);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const pathname = usePathname();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const openCart = useCartStore((s) => s.openCart);
  const itemCount = useCartStore((s) => s.getItemCount());

  useEffect(() => {
    const apiBase =
      process.env.NEXT_PUBLIC_API_URL || "https://rida-optical-backend.vercel.app";
    fetch(`${apiBase}/api/v1/categories`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setCategories(data);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setCatDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/store?q=${encodeURIComponent(searchQuery.trim())}`;
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm transition-all">
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Mobile Menu Button */}
          <div className="flex items-center lg:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 -ml-2 text-gray-700 hover:text-brand-primary"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-2 group">
              <SafeImage
                src="/images/rida-optical-logo.jpg"
                fallbackSrc="/images/logo of rida optical.jpeg"
                alt="Rida Optical"
                width={140}
                height={77}
                priority
                className="h-12 sm:h-14 w-auto object-contain"
              />
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-6 text-sm font-semibold">
            {STATIC_NAV_BEFORE.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "transition-colors py-1 relative",
                    isActive
                      ? "text-brand-primary font-bold after:content-[''] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-brand-primary"
                      : "text-gray-700 hover:text-brand-primary"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}

            {/* Dynamic Categories Dropdown Button */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setCatDropdownOpen((prev) => !prev)}
                className={cn(
                  "flex items-center gap-1.5 py-1 transition-colors",
                  pathname.startsWith("/category") || catDropdownOpen
                    ? "text-brand-primary font-bold"
                    : "text-gray-700 hover:text-brand-primary"
                )}
              >
                <span>Categories</span>
                <ChevronDown
                  className={cn(
                    "w-4 h-4 transition-transform duration-200",
                    catDropdownOpen && "rotate-180"
                  )}
                />
              </button>

              {catDropdownOpen && (
                <div className="absolute left-0 top-full mt-3 w-60 bg-white rounded-2xl border border-gray-200/90 shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-400 border-b border-gray-100">
                    Browse Categories
                  </div>
                  <div className="py-1 max-h-80 overflow-y-auto">
                    {categories.map((cat) => (
                      <Link
                        key={cat.id || cat.slug}
                        href={`/category/${cat.slug}`}
                        onClick={() => setCatDropdownOpen(false)}
                        className={cn(
                          "flex items-center justify-between px-4 py-2.5 text-xs font-semibold transition-colors",
                          pathname === `/category/${cat.slug}`
                            ? "bg-blue-50 text-brand-primary"
                            : "text-gray-700 hover:bg-gray-50 hover:text-brand-primary"
                        )}
                      >
                        <span className="flex items-center gap-2">
                          <Tag className="w-3.5 h-3.5 text-brand-primary/70" />
                          <span>{cat.name}</span>
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {STATIC_NAV_AFTER.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "transition-colors py-1 relative",
                    isActive
                      ? "text-brand-primary font-bold after:content-[''] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-brand-primary"
                      : "text-gray-700 hover:text-brand-primary"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            {/* Search Trigger */}
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2 text-gray-700 hover:text-brand-primary transition-colors rounded-full hover:bg-gray-100"
              aria-label="Search products"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* WhatsApp Quick Link */}
            <a
              href="https://wa.me/923212318001"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-green-50 text-green-700 hover:bg-green-100 transition-colors border border-green-200"
            >
              <MessageCircle className="w-4 h-4 text-green-600" />
              <span>WhatsApp</span>
            </a>

            {/* Cart Drawer Trigger */}
            <button
              onClick={openCart}
              className="relative p-2 text-gray-700 hover:text-brand-primary transition-colors rounded-full hover:bg-gray-100"
              aria-label="Open cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-primary text-white text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center animate-pulse">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Expandable Search Input */}
        {searchOpen && (
          <div className="py-3 px-2 border-t border-gray-100">
            <form onSubmit={handleSearchSubmit} className="relative max-w-xl mx-auto">
              <input
                type="text"
                placeholder="Search frame models, colors (e.g. Maybach, Silver, Blue-cut)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
                className="w-full pl-10 pr-24 py-2 text-sm border border-gray-300 rounded-full focus:outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-sky/50"
              />
              <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-gray-400" />
              <button
                type="submit"
                className="absolute right-1 top-1 bottom-1 px-4 text-xs font-semibold bg-brand-primary text-white rounded-full hover:bg-brand-hover transition-colors"
              >
                Search
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-gray-200 bg-white px-4 pt-3 pb-6 space-y-2 shadow-lg animate-in slide-in-from-top-4">
          {STATIC_NAV_BEFORE.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className={cn(
                "block px-3 py-2.5 rounded-lg text-base font-medium transition-colors",
                pathname === item.href
                  ? "bg-brand-primary/10 text-brand-primary font-bold"
                  : "text-gray-700 hover:bg-gray-50 hover:text-brand-primary"
              )}
            >
              {item.label}
            </Link>
          ))}

          {/* Mobile Categories Accordion */}
          <div>
            <button
              type="button"
              onClick={() => setMobileCatsOpen((prev) => !prev)}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-base font-medium text-gray-700 hover:bg-gray-50 hover:text-brand-primary transition-colors"
            >
              <span>Categories</span>
              <ChevronDown
                className={cn(
                  "w-4 h-4 transition-transform",
                  mobileCatsOpen && "rotate-180"
                )}
              />
            </button>
            {mobileCatsOpen && (
              <div className="pl-4 mt-1 space-y-1 border-l-2 border-gray-100 ml-3">
                {categories.map((cat) => (
                  <Link
                    key={cat.id || cat.slug}
                    href={`/category/${cat.slug}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:text-brand-primary hover:bg-gray-50"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {STATIC_NAV_AFTER.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className={cn(
                "block px-3 py-2.5 rounded-lg text-base font-medium transition-colors",
                pathname === item.href
                  ? "bg-brand-primary/10 text-brand-primary font-bold"
                  : "text-gray-700 hover:bg-gray-50 hover:text-brand-primary"
              )}
            >
              {item.label}
            </Link>
          ))}

          <div className="pt-4 border-t border-gray-100 flex flex-col gap-2">
            <a
              href="https://wa.me/923212318001"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg text-sm font-semibold bg-green-500 text-white hover:bg-green-600 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Direct WhatsApp Order (+92 321 2318001)</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
