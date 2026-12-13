import React from "react";
import type { Metadata } from "next";
import { HeroBanner } from "@/components/home/HeroBanner";
import { OrganizationLocalBusinessJsonLd, FaqJsonLd } from "@/components/seo/JsonLd";
import { faqs as storeFaqs } from "@/lib/data/initial-data";

import { SeaBuckthornSpotlight } from "@/components/home/SeaBuckthornSpotlight";
import { AshwagandhaSpotlight } from "@/components/home/AshwagandhaSpotlight";
import { FeaturedSection } from "@/components/home/FeaturedSection";
import { ShopByConcern } from "@/components/home/ShopByConcern";
import { BrandRangeSection } from "@/components/home/BrandRangeSection";
import { CategoryCards } from "@/components/home/CategoryCards";
import { CustomerReviews } from "@/components/home/CustomerReviews";
import { OurVisionSection } from "@/components/home/OurVisionSection";
import { OurBlogsSection } from "@/components/home/OurBlogsSection";
import { HomeFAQ } from "@/components/home/HomeFAQ";
import { dataStore } from "@/lib/db/data-store";

export const revalidate = 60; // ISR cache revalidation

export const metadata: Metadata = {
  title: "Pure Ayurvedic Rituals, Hair Care & Skincare",
  description:
    "Handcrafted in Varanasi, India. Shop 100% pure Ayurvedic Kapur Kachri, Himalayan Sea Buckthorn pulp, Ubtan face packs & organic herbs. Free from chemicals.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Shree Vidhi Organics | Pure Ayurvedic Rituals, Hair Care & Skincare",
    description:
      "Handcrafted in Varanasi, India. Shop 100% pure Ayurvedic Kapur Kachri, Himalayan Sea Buckthorn pulp, Ubtan face packs & organic herbs.",
    url: "https://www.shreevidhiorganics.com/",
    type: "website",
    images: [
      {
        url: "/pictures/banners/hero_banner_shreevidhi.webp",
        width: 1200,
        height: 630,
        alt: "Shree Vidhi Organics Pure Ayurvedic Rituals",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Shree Vidhi Organics | Pure Ayurvedic Rituals from Varanasi",
    description:
      "100% pure Ayurvedic haircare, skincare & organic herbal powders handcrafted in Varanasi.",
    images: ["/pictures/banners/hero_banner_shreevidhi.webp"],
  },
};

export default function HomePage() {
  const allProducts = dataStore.getProducts();
  const seaBuckthornProduct = allProducts.find(
    (p) => p.id === "prod-seabuckthorn-pulp" || p.slug?.includes("sea-buckthorn")
  );
  const ashwagandhaProduct = allProducts.find(
    (p) => p.id === "prod-ashwagandha-capsules" || p.slug?.includes("ashwagandha")
  );

  return (
    <div className="flex flex-col">
      <OrganizationLocalBusinessJsonLd />
      <FaqJsonLd items={storeFaqs} />
      {/* 1. Catchy & Minimalist Hero Section with Fixed Background */}
      <HeroBanner />

      {/* 2. Quick Trust Bar */}




      {/* 4. Complete Catalog: All Ayurvedic Products Listed */}
      <FeaturedSection
        eyebrow="AUTHENTIC VARANASI HERBS"
        title="Our Ayurvedic Collection"
        description="Pure, chemical-free everyday care loved by thousands across India. Handcrafted in Varanasi with 100% natural herbs."
        products={allProducts}
        viewAllHref="/shop"
        viewAllText={`Explore All ${allProducts.length} Products`}
        bgColor="white"
        limit={allProducts.length}
      />

      {/* 3. Individual Display / Spotlight of Sea Buckthorn Pulp */}
      <SeaBuckthornSpotlight product={seaBuckthornProduct} />

      {/* 5. Interactive Shop by Concern */}
      <ShopByConcern />

      {/* 5b. Spotlight of Ashwagandha Capsules */}
      <AshwagandhaSpotlight product={ashwagandhaProduct} />

      {/* 6. Why Choose Us / Brand Value Proposition */}
      <BrandRangeSection />

      {/* 7. Shop by Category */}
      <CategoryCards />

      {/* 8. Real Customer Reviews & Verified Social Proof */}
      <CustomerReviews />

      {/* 9. Founder Story & Varanasi Women Empowerment */}
      <OurVisionSection />

      {/* 10. Ayurvedic Rituals & Knowledge Journal */}
      <OurBlogsSection />

      {/* 11. Frequently Asked Questions Accordion */}
      <HomeFAQ />
    </div>
  );
}
