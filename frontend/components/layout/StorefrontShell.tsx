"use client";

import React from "react";
import { usePathname } from "next/navigation";
import AnnouncementBar from "@/components/layout/AnnouncementBar";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWhatsApp from "@/components/layout/FloatingWhatsApp";
import FloatingReviewButton from "@/components/layout/FloatingReviewButton";
import CartDrawer from "@/components/layout/CartDrawer";
import SiteLoader from "@/components/layout/SiteLoader";

export default function StorefrontShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/admin");

  if (isAdminRoute) {
    return <main className="min-h-screen bg-slate-50">{children}</main>;
  }

  return (
    <>
      <SiteLoader />
      <AnnouncementBar />
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <FloatingWhatsApp />
      <FloatingReviewButton />
      <CartDrawer />
    </>
  );
}
