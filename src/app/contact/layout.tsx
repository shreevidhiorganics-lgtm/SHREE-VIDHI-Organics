import React from "react";
import type { Metadata } from "next";
import { OrganizationLocalBusinessJsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = {
  title: "Contact Us & Ayurvedic Consultation",
  description:
    "Connect with Shree Vidhi Organics in Varanasi for Ayurvedic dosage advice, doshic consultations, order dispatch help & bulk herbal inquiries.",
  alternates: {
    canonical: "/contact",
  },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <OrganizationLocalBusinessJsonLd />
      {children}
    </>
  );
}
