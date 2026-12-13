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
        sameAs: ["https://www.instagram.com/shree_vidhi_organics/"],
        knowsAbout: [
          "Ayurveda",
          "Herbal Hair Care",
          "Natural Skincare",
          "Ubtan Face Packs",
          "Ayurvedic Supplements",
          "Himalayan Sea Buckthorn",
        ],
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
      {
        "@type": "WebSite",
        "@id": `${baseUrl}/#website`,
        url: baseUrl,
        name: "Shree Vidhi Organics",
        publisher: {
          "@id": `${baseUrl}/#organization`,
        },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${baseUrl}/search?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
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
  const packSize = product.variants?.[0]?.size || product.variants?.[0]?.title;
  const inStock = product.stock > 0;

  const additionalProperty: { "@type": string; name: string; value: string }[] = [
    {
      "@type": "PropertyValue",
      name: "Formulation",
      value: "100% Pure Ayurvedic & Natural (Paraben & Sulfate Free)",
    },
  ];
  if (packSize) {
    additionalProperty.push({
      "@type": "PropertyValue",
      name: "Net Quantity",
      value: packSize,
    });
  }
  if (product.ingredientsText) {
    additionalProperty.push({
      "@type": "PropertyValue",
      name: "Key Ingredients",
      value: product.ingredientsText.slice(0, 250),
    });
  }

  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    category: product.categoryName,
    image: images.length > 0 ? images : [`${baseUrl}/pictures/banners/hero_banner_shreevidhi.webp`],
    description: product.shortDesc || product.description.slice(0, 300),
    sku: product.sku,
    countryOfOrigin: {
      "@type": "Country",
      name: "India",
    },
    brand: {
      "@type": "Brand",
      name: "Shree Vidhi Organics",
    },
    additionalProperty,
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

export function CategoryCollectionJsonLd({
  categoryName,
  categorySlug,
  description,
  products,
}: {
  categoryName: string;
  categorySlug: string;
  description: string;
  products: Pick<Product, "name" | "slug">[];
}) {
  const baseUrl = getSiteUrl();
  const pageUrl = `${baseUrl}/shop/${categorySlug}`;
  const data = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${pageUrl}#collection`,
    name: categoryName,
    description,
    url: pageUrl,
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["h1", "[data-aeo-summary]"],
    },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: products.length,
      itemListElement: products.map((product, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: product.name,
        url: `${baseUrl}/product/${product.slug}`,
      })),
    },
  };

  return <JsonLdScript data={data} />;
}
