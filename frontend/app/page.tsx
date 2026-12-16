import HeroSection from "@/components/home/HeroSection";
import CategoryCarousel from "@/components/home/CategoryCarousel";
import FeaturedProductsGrid from "@/components/home/FeaturedProductsGrid";
import CustomerReviewsShowcase from "@/components/home/CustomerReviewsShowcase";
import PromoBanner from "@/components/home/PromoBanner";
import TrustBadges from "@/components/home/TrustBadges";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <CategoryCarousel />
      <FeaturedProductsGrid />
      <CustomerReviewsShowcase />
      <PromoBanner />
      <TrustBadges />
    </>
  );
}
