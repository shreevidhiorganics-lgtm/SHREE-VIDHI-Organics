import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dataStore } from "@/lib/db/data-store";
import { ensureDatabaseHydrated } from "@/lib/db/server-sync";
import { ShopClient } from "@/components/shop/ShopClient";
import { BreadcrumbJsonLd, CategoryCollectionJsonLd } from "@/components/seo/JsonLd";
import { getSiteUrl } from "@/lib/utils";

export const revalidate = 60;

interface CategoryShopPageProps {
  params: { category: string };
}

export async function generateStaticParams() {
  await ensureDatabaseHydrated();
  return dataStore.getCategories().map((cat) => ({
    category: cat.slug,
  }));
}

export async function generateMetadata({
  params,
}: CategoryShopPageProps): Promise<Metadata> {
  await ensureDatabaseHydrated();
  const activeCat = dataStore
    .getCategories()
    .find((c) => c.slug === params.category);

  if (!activeCat) {
    return {
      title: "Category Not Found",
    };
  }

  const baseUrl = getSiteUrl();
  const title = `${activeCat.name} — Pure Ayurvedic Remedies`;
  const description = `${activeCat.description} Handcrafted in Varanasi by Shree Vidhi Organics with 100% pure botanical herbs.`;
  const imageUrl = activeCat.image?.startsWith("http")
    ? activeCat.image
    : `${baseUrl}${activeCat.image || "/pictures/banners/hero_banner_shreevidhi.webp"}`;

  return {
    title,
    description,
    alternates: {
      canonical: `/shop/${activeCat.slug}`,
    },
    openGraph: {
      title: `${title} | Shree Vidhi Organics`,
      description,
      url: `${baseUrl}/shop/${activeCat.slug}`,
      type: "website",
      images: [
        {
          url: imageUrl,
          width: 800,
          height: 800,
          alt: `${activeCat.name} — Shree Vidhi Organics`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Shree Vidhi Organics`,
      description,
      images: [imageUrl],
    },
  };
}

export default async function CategoryShopPage({
  params,
}: CategoryShopPageProps) {
  await ensureDatabaseHydrated();
  const activeCat = dataStore
    .getCategories()
    .find((c) => c.slug === params.category);

  if (!activeCat) {
    notFound();
  }

  const products = dataStore
    .getProducts()
    .filter((p) => p.status === "PUBLISHED");
  const categoryProducts = products.filter(
    (p) =>
      p.categoryId === activeCat.id ||
      p.categoryName?.toLowerCase() === activeCat.name.toLowerCase()
  );

  const breadcrumbs = [
    { name: "Home", url: "/" },
    { name: "Shop", url: "/shop" },
    { name: activeCat.name, url: `/shop/${activeCat.slug}` },
  ];

  return (
    <>
      <BreadcrumbJsonLd items={breadcrumbs} />
      <CategoryCollectionJsonLd
        categoryName={activeCat.name}
        categorySlug={activeCat.slug}
        description={activeCat.description}
        products={categoryProducts}
      />
      <ShopClient
        initialProducts={products}
        initialCategory={activeCat.slug}
        categoryTitle={activeCat.name}
        categoryDescription={`${activeCat.description} Handcrafted in small batches in Varanasi using pure, chemical-free Ayurvedic herbs.`}
      />
    </>
  );
}
