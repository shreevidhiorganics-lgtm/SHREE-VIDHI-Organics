import React from "react";
import type { Metadata } from "next";
import { faqs } from "@/lib/data/initial-data";
import { FaqJsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description:
    "Answers about Shree Vidhi Organics 100% pure Ayurvedic herbs, shipping timelines, Razorpay payments, COD orders & traditional usage rituals.",
  alternates: {
    canonical: "/faq",
  },
};

export default function FaqLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <FaqJsonLd items={faqs} />
      {children}
    </>
  );
}
