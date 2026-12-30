export interface EditableCarouselCategory {
  title: string;
  subtitle: string;
  href: string;
  image: string;
  alt: string;
}

export interface EditableLensOption {
  id: string;
  label: string;
  price_pkr: number;
}

export interface EditableFaqItem {
  q: string;
  a: string;
}

export interface SiteSettings {
  carouselCategories: EditableCarouselCategory[];
  lensOptions: EditableLensOption[];
  promoBanner: {
    title: string;
    subtitle: string;
    couponCode: string;
    ctaLabel: string;
    ctaHref: string;
  };
  aboutSection: {
    eyebrow: string;
    title: string;
    description: string;
    address: string;
    imageUrl: string;
  };
  faqs: EditableFaqItem[];
}

export const SITE_SETTINGS_STORAGE_KEY = "rida_optical_site_settings";

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  carouselCategories: [
    {
      title: "Men",
      subtitle: "Classic & Designer Frames",
      href: "/category/men",
      image: "/images/for mens coollection.jpeg",
      alt: "Men optical eyewear collection",
    },
    {
      title: "Women",
      subtitle: "Elegant & Trending Styles",
      href: "/category/women",
      image: "/images/women collection.jpeg",
      alt: "Women optical eyewear collection",
    },
    {
      title: "Kids",
      subtitle: "Durable & Lightweight Fits",
      href: "/category/kids",
      image: "/images/kids collection.jpeg",
      alt: "Kids optical eyewear collection",
    },
    {
      title: "Sunglasses",
      subtitle: "UV400 & Polarized Styles",
      href: "/category/sunglasses",
      image: "/images/for mens coollection.jpeg",
      alt: "Sunglasses collection",
    },
    {
      title: "Transition Glasses",
      subtitle: "Photochromic Sunlight Lenses",
      href: "/category/transition-glasses",
      image: "/images/women collection.jpeg",
      alt: "Transition Glasses collection",
    },
  ],
  lensOptions: [
    { id: "clear-lenses", label: "Clear Lenses", price_pkr: 1000 },
    { id: "clear-lenses-premium", label: "Clear Lenses (Premium)", price_pkr: 2200 },
    { id: "screen-clear", label: "Screen Clear", price_pkr: 1500 },
    { id: "screen-clear-premium", label: "Screen Clear (Premium)", price_pkr: 2500 },
    { id: "screen-photochromic", label: "Screen Photochromic", price_pkr: 1600 },
    { id: "screen-photochromic-premium", label: "Screen Photochromic (Premium)", price_pkr: 3500 },
    { id: "drive-clear", label: "Drive Clear", price_pkr: 1900 },
    { id: "drive-clear-premium", label: "Drive Clear (Premium)", price_pkr: 2500 },
    { id: "drive-photochromic", label: "Drive Photochromic", price_pkr: 2500 },
    { id: "drive-photochromic-premium", label: "Drive Photochromic (Premium)", price_pkr: 3500 },
    { id: "unbreakable-clear", label: "Unbreakable Clear", price_pkr: 1500 },
    { id: "unbreakable-screen", label: "Unbreakable Screen", price_pkr: 1600 },
    { id: "unbreakable-photochromic", label: "Unbreakable Photochromic", price_pkr: 3200 },
  ],
  promoBanner: {
    title: "Buy Any Transition Glasses At 10% Discount",
    subtitle:
      "Experience crystal clarity indoors and automatic sunglasses protection outdoors with our certified photochromic transition lenses. Use coupon code at checkout or on WhatsApp.",
    couponCode: "OFF10",
    ctaLabel: "Shop Transition Glasses",
    ctaHref: "/category/transition-glasses",
  },
  aboutSection: {
    eyebrow: "About Us",
    title: "Your One-Stop Optical Store for Designer Frames & Custom Lenses",
    description:
      "At Rida Optical, we combine precision prescription lens craftsmanship with modern, comfortable eyewear designs. Whether you need blue-cut screen protection, adaptive transition glasses, or classic optical frames, we deliver nationwide across Pakistan with Cash on Delivery.",
    address:
      "Shop No. 2, Fatima Shopping Mall, Main Kasba Colony Bus Stop, Karachi, Sindh (74700)",
    imageUrl: "https://ridaoptical.com/wp-content/uploads/2025/07/1000424554-scaled.jpg",
  },
  faqs: [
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
  ],
};

export function loadSiteSettings(): SiteSettings {
  if (typeof window === "undefined") return DEFAULT_SITE_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SITE_SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SITE_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<SiteSettings>;
    return {
      carouselCategories:
        Array.isArray(parsed.carouselCategories) && parsed.carouselCategories.length > 0
          ? parsed.carouselCategories
          : DEFAULT_SITE_SETTINGS.carouselCategories,
      lensOptions:
        Array.isArray(parsed.lensOptions) && parsed.lensOptions.length > 0
          ? parsed.lensOptions
          : DEFAULT_SITE_SETTINGS.lensOptions,
      promoBanner: {
        ...DEFAULT_SITE_SETTINGS.promoBanner,
        ...(parsed.promoBanner || {}),
      },
      aboutSection: {
        ...DEFAULT_SITE_SETTINGS.aboutSection,
        ...(parsed.aboutSection || {}),
      },
      faqs:
        Array.isArray(parsed.faqs) && parsed.faqs.length > 0
          ? parsed.faqs
          : DEFAULT_SITE_SETTINGS.faqs,
    };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export function saveSiteSettings(settings: SiteSettings): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SITE_SETTINGS_STORAGE_KEY, JSON.stringify(settings));
}

export function resetSiteSettings(): SiteSettings {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(SITE_SETTINGS_STORAGE_KEY);
  }
  return DEFAULT_SITE_SETTINGS;
}
