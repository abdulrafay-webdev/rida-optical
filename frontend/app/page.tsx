import HeroSection from "@/components/home/HeroSection";
import CategoryCarousel from "@/components/home/CategoryCarousel";
import SplitCollectionShowcase from "@/components/home/SplitCollectionShowcase";
import FeaturedProductsGrid from "@/components/home/FeaturedProductsGrid";
import CustomerReviewsShowcase from "@/components/home/CustomerReviewsShowcase";
import AboutSplitSection from "@/components/home/AboutSplitSection";
import FaqSection from "@/components/home/FaqSection";
import PromoBanner from "@/components/home/PromoBanner";
import TrustBadges from "@/components/home/TrustBadges";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <CategoryCarousel />
      <SplitCollectionShowcase
        eyebrow="Men's Collection"
        title="Men's Optical Frames"
        promoTitle="Elevate Your Daily Vision"
        promoSubtitle="Rimless, metal, and acetate prescription frames tailored for comfort and clarity."
        categorySlug="men"
        fallbackStartIndex={0}
      />
      <SplitCollectionShowcase
        eyebrow="Adaptive Protection"
        title="Transition Glasses"
        promoTitle="Smart Lenses For Every Light"
        promoSubtitle="Photochromic transition lenses that stay clear indoors and darken in sunlight."
        categorySlug="transition-glasses"
        fallbackStartIndex={4}
        reverse
        bgClass="bg-white"
      />
      <FeaturedProductsGrid />
      <CustomerReviewsShowcase />
      <AboutSplitSection />
      <FaqSection />
      <PromoBanner />
      <TrustBadges />
    </>
  );
}
