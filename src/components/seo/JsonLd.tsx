import React from "react";
import { FAQ, Product } from "@/types";
import { getSiteUrl } from "@/lib/utils";

export function JsonLdScript({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function OrganizationLocalBusinessJsonLd() {
  const baseUrl = getSiteUrl();
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${baseUrl}/#organization`,
        name: "Shree Vidhi Organics",
        url: baseUrl,
        logo: `${baseUrl}/pictures/brand/shreevidhi_logo.avif`,
        founder: {
          "@type": "Person",
          name: "Aditi Singh",
        },
        email: "shreevidhiorganics@gmail.com",
        sameAs: ["https://www.instagram.com/shreevidhiorganics/"],
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer service",
          email: "shreevidhiorganics@gmail.com",
          areaServed: "IN",
          availableLanguage: ["en", "hi"],
        },
      },
      {
        "@type": "LocalBusiness",
        "@id": `${baseUrl}/#localbusiness`,
        name: "Shree Vidhi Organics",
        url: baseUrl,
        image: `${baseUrl}/pictures/banners/hero_banner_shreevidhi.webp`,
        email: "shreevidhiorganics@gmail.com",
        priceRange: "₹99 - ₹1,999",
        address: {
          "@type": "PostalAddress",
          streetAddress: "N15/170 A Badi Gaibi Chauraha, Birdopur",
          addressLocality: "Varanasi",
          addressRegion: "Uttar Pradesh",
          postalCode: "221010",
          addressCountry: "IN",
        },
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
            opens: "10:00",
            closes: "19:00",
          },
        ],
      },
    ],
  };

  return <JsonLdScript data={data} />;
}

export function BreadcrumbJsonLd({
  items,
}: {
  items: { name: string; url: string }[];
}) {
  const baseUrl = getSiteUrl();
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : `${baseUrl}${item.url}`,
    })),
  };

  return <JsonLdScript data={data} />;
}

export function ProductJsonLd({ product }: { product: Product }) {
  const baseUrl = getSiteUrl();
  const productUrl = `${baseUrl}/product/${product.slug}`;
  const images = (product.images || []).map((img) =>
    img.url.startsWith("http") ? img.url : `${baseUrl}${img.url}`
  );
  const price = product.variants?.[0]?.price ?? product.salePrice;
  const inStock = product.stock > 0;

  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: images.length > 0 ? images : [`${baseUrl}/pictures/banners/hero_banner_shreevidhi.webp`],
    description: product.shortDesc || product.description.slice(0, 300),
    sku: product.sku,
    brand: {
      "@type": "Brand",
      name: "Shree Vidhi Organics",
    },
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "INR",
      price: String(price),
      availability: inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: {
          "@type": "MonetaryAmount",
          value: "49",
          currency: "INR",
        },
        shippingDestination: {
          "@type": "DefinedRegion",
          addressCountry: "IN",
        },
      },
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "IN",
        returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
        merchantReturnLink: `${baseUrl}/return-policy`,
      },
    },
  };

  if (product.rating > 0 && product.reviewCount > 0) {
    data.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: String(product.rating),
      reviewCount: String(product.reviewCount),
    };
  }

  return <JsonLdScript data={data} />;
}

export function FaqJsonLd({
  items,
}: {
  items: Pick<FAQ, "question" | "answer">[];
}) {
  if (!items || items.length === 0) return null;
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return <JsonLdScript data={data} />;
}
