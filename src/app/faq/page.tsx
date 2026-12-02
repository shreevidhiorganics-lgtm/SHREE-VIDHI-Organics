import React from "react";
import type { Metadata } from "next";
import { faqs } from "@/lib/data/initial-data";
import { FaqClient } from "@/components/faq/FaqClient";
import { BreadcrumbJsonLd, FaqJsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = {
  title: "Frequently Asked Questions (FAQs)",
  description:
    "Answers to common questions about Shree Vidhi Organics 100% pure Ayurvedic powders, Varanasi sourcing, shipping timelines, payments, and dosage rituals.",
  alternates: {
    canonical: "/faq",
  },
  openGraph: {
    title: "Frequently Asked Questions | Shree Vidhi Organics",
    description:
      "Everything you need to know about our pure Ayurvedic products, pan-India shipping, and usage rituals.",
    url: "https://www.shreevidhiorganics.com/faq",
    type: "website",
  },
};

export default function FAQPage() {
  const breadcrumbs = [
    { name: "Home", url: "/" },
    { name: "FAQs", url: "/faq" },
  ];

  return (
    <>
      <BreadcrumbJsonLd items={breadcrumbs} />
      <FaqJsonLd items={faqs} />
      <FaqClient />
    </>
  );
}
