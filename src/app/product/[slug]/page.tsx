import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dataStore } from "@/lib/db/data-store";
import { ensureDatabaseHydrated } from "@/lib/db/server-sync";
import { ProductDetailClient } from "@/components/products/ProductDetailClient";
import { BreadcrumbJsonLd, FaqJsonLd, ProductJsonLd } from "@/components/seo/JsonLd";
import { getSiteUrl } from "@/lib/utils";
import { Product } from "@/types";

export const revalidate = 60;

interface ProductPageProps {
  params: { slug: string };
}

function buildProductFaqs(product: Product) {
  return [
    {
      question: `How do I use ${product.name}?`,
      answer: product.howToUse || "Use as directed on the pouch as part of your daily Ayurvedic ritual.",
    },
    {
      question: `What are the ingredients in ${product.name}?`,
      answer:
        product.ingredientsText ||
        "100% pure, single-origin Ayurvedic botanicals with zero synthetic chemicals or artificial fragrances.",
    },
    {
      question: `How long does delivery take for ${product.name}?`,
      answer:
        product.shippingInfo ||
        "Dispatched within 24 hours from Varanasi via Shiprocket express courier (flat ₹49 pan-India shipping).",
    },
  ];
}

export async function generateStaticParams() {
  await ensureDatabaseHydrated();
  return dataStore
    .getProducts()
    .filter((p) => p.status === "PUBLISHED")
    .map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  await ensureDatabaseHydrated();
  const product = dataStore.getProducts().find((p) => p.slug === params.slug);
  if (!product) {
    return { title: "Product Not Found" };
  }

  const baseUrl = getSiteUrl();
  const cleanTitle = (product.metaTitle || product.name).slice(0, 60);
  const cleanDesc = (product.metaDescription || product.shortDesc || product.description).slice(0, 160);
  const ogImg = product.images[0]?.url || "/pictures/banners/hero_banner_shreevidhi.webp";
  const absImg = ogImg.startsWith("http") ? ogImg : `${baseUrl}${ogImg}`;

  return {
    title: cleanTitle,
    description: cleanDesc,
    alternates: {
      canonical: `/product/${product.slug}`,
    },
    openGraph: {
      title: `${cleanTitle} | Shree Vidhi Organics`,
      description: cleanDesc,
      url: `${baseUrl}/product/${product.slug}`,
      type: "website",
      images: [
        {
          url: absImg,
          width: 800,
          height: 800,
          alt: `Shree Vidhi Organics ${product.name}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${cleanTitle} | Shree Vidhi Organics`,
      description: cleanDesc,
      images: [absImg],
    },
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  await ensureDatabaseHydrated();
  const allProducts = dataStore
    .getProducts()
    .filter((p) => p.status === "PUBLISHED");
  const product = allProducts.find((p) => p.slug === params.slug);

  if (!product) {
    notFound();
  }

  const categoryObj = dataStore
    .getCategories()
    .find((c) => c.id === product.categoryId);
  const productFaqs = buildProductFaqs(product);
  const breadcrumbs = [
    { name: "Home", url: "/" },
    { name: "Shop", url: "/shop" },
    {
      name: product.categoryName || "Ayurveda",
      url: categoryObj?.slug ? `/shop/${categoryObj.slug}` : "/shop",
    },
    { name: product.name, url: `/product/${product.slug}` },
  ];

  return (
    <>
      <ProductJsonLd product={product} />
      <BreadcrumbJsonLd items={breadcrumbs} />
      <FaqJsonLd items={productFaqs} />
      <ProductDetailClient
        product={product}
        allProducts={allProducts}
        productFaqs={productFaqs}
      />
    </>
  );
}
