import React from "react";
import type { Metadata } from "next";
import { ContactClient } from "@/components/contact/ContactClient";
import { BreadcrumbJsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = {
  title: "Contact Us — Varanasi Ayurvedic Support",
  description:
    "Connect with Shree Vidhi Organics in Varanasi for doshic product advice, wholesale Ayurvedic sourcing, or order assistance.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "Contact Shree Vidhi Organics",
    description:
      "Reach our Varanasi team for Ayurvedic consultation, order support, and bulk inquiries.",
    url: "https://www.shreevidhiorganics.com/contact",
    type: "website",
  },
};

export default function ContactPage() {
  const breadcrumbs = [
    { name: "Home", url: "/" },
    { name: "Contact Us", url: "/contact" },
  ];

  return (
    <>
      <BreadcrumbJsonLd items={breadcrumbs} />
      <ContactClient />
    </>
  );
}
