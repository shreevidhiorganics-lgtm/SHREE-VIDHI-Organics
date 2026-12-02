import React from "react";
import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import { dataStore } from "@/lib/db/data-store";
import { ensureDatabaseHydrated } from "@/lib/db/server-sync";
import { ShopClient } from "@/components/shop/ShopClient";
import { BreadcrumbJsonLd } from "@/components/seo/JsonLd";

export const revalidate = 60;

interface ShopPageProps {
  searchParams?: { category?: string; search?: string };
}

export async function generateMetadata({
  searchParams,
}: ShopPageProps): Promise<Metadata> {
  await ensureDatabaseHydrated();
  const categorySlug = searchParams?.category;
  const categories = dataStore.getCategories();
  const activeCat = categorySlug
    ? categories.find((c) => c.slug === categorySlug)
    : undefined;

  if (searchParams?.search) {
    return {
      title: `Search: ${searchParams.search}`,
      robots: { index: false, follow: true },
    };
  }

  if (activeCat) {
    return {
      title: `${activeCat.name} — Pure Ayurvedic Remedies`,
      description: `${activeCat.description} Handcrafted in Varanasi by Shree Vidhi Organics with 100% pure botanical herbs.`,
      alternates: {
        canonical: `/shop?category=${activeCat.slug}`,
      },
    };
  }

  return {
    title: "Shop Pure Ayurvedic Herbs, Hair & Skin Care",
    description:
      "Browse 100% pure Ayurvedic hair powders, Ubtan face packs, wild Kasturi Haldi & Himalayan Sea Buckthorn pulp handcrafted in Varanasi.",
    alternates: {
      canonical: "/shop",
    },
  };
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  await ensureDatabaseHydrated();
  const categorySlug = searchParams?.category;
  const activeCat = categorySlug
    ? dataStore.getCategories().find((c) => c.slug === categorySlug)
    : undefined;

  if (activeCat) {
    permanentRedirect(`/shop/${activeCat.slug}`);
  }

  const products = dataStore
    .getProducts()
    .filter((p) => p.status === "PUBLISHED");

  const breadcrumbs = [
    { name: "Home", url: "/" },
    { name: "Shop", url: "/shop" },
  ];

  return (
    <>
      <BreadcrumbJsonLd items={breadcrumbs} />
      <ShopClient initialProducts={products} />
    </>
  );
}
