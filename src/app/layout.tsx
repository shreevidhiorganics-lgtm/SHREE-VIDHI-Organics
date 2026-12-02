import type { Metadata, Viewport } from "next";
import "./globals.css";
import { getSiteUrl } from "@/lib/utils";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
  themeColor: "#FAF8F5",
};
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { SearchModal } from "@/components/common/SearchModal";
import { QuickViewModal } from "@/components/products/QuickViewModal";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { ToastContainer } from "@/components/common/ToastContainer";
import { ScrollProgressBar } from "@/components/common/ScrollProgressBar";
import { AmbientGlow } from "@/components/common/AmbientGlow";
// import AIAssistantWidget from "@/components/common/AIAssistantWidget";
// import WhatsAppButton from "@/components/common/WhatsAppButton";
import ExitIntentModal from "@/components/common/ExitIntentModal";
import CookieConsentBanner from "@/components/marketing/CookieConsentBanner";
import MarketingScripts from "@/components/marketing/MarketingScripts";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.shreevidhiorganics.com"),
  alternates: {
    canonical: "/",
  },
  title: {
    default: "Shree Vidhi Organics | Pure Ayurvedic Rituals, Hair Care & Skincare",
    template: "%s | Shree Vidhi Organics",
  },
  description:
    "Handcrafted in Varanasi, India. Discover 100% pure Ayurvedic Kapur Kachri powder, Himalayan Sea Buckthorn pulp, 15-Herb Vedic face packs, and organic herbal powders. Free from synthetic chemicals.",
  keywords: [
    "Shree Vidhi Organics",
    "Ayurvedic hair care",
    "Kapur Kachri powder",
    "Sea Buckthorn pulp",
    "Vedic blend face pack",
    "Varanasi Ayurveda",
    "Herbal skincare",
    "Wild Kasturi turmeric",
    "Organic hair growth",
  ],
  authors: [{ name: "Shree Vidhi Organics" }],
  creator: "Shree Vidhi Organics",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://www.shreevidhiorganics.com",
    title: "Shree Vidhi Organics | Pure Ayurvedic Rituals from Varanasi",
    description: "Time-tested organic and Ayurvedic skincare, haircare, and wellness preparations handcrafted in small batches.",
    siteName: "Shree Vidhi Organics",
    images: [
      {
        url: "/pictures/banners/hero_banner_shreevidhi.webp",
        width: 1200,
        height: 630,
        alt: "Shree Vidhi Organics Sacred Ayurvedic Preparations",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Shree Vidhi Organics | Ancient Wisdom. Modern Wellness.",
    description: "Pure Ayurvedic haircare, skincare, and superfoods from Varanasi.",
  },
  icons: {
    icon: [
      { url: "/pictures/brand/shreevidhi_icon.png", type: "image/png" },
    ],
    shortcut: ["/pictures/brand/shreevidhi_icon.png"],
    apple: [
      { url: "/pictures/brand/shreevidhi_icon.png", type: "image/png" },
    ],
  },
  verification: {
    google: "SS0a4Zefe-dscBs8SzT4BqLWAOIkGXKA5zUhxgbWkYE",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col font-sans bg-[#FAF8F5] text-[#18231C] antialiased selection:bg-[#7D9980]/20">
        <ScrollProgressBar />
        <AmbientGlow />
        <AnnouncementBar />
        <Header />
        <main className="flex-1 w-full max-w-full overflow-x-hidden">{children}</main>
        <Footer />

        {/* Global Modals & Notifications */}
        <CartDrawer />
        <SearchModal />
        <QuickViewModal />
        <MobileMenu />
        <ToastContainer />

        {/* 2026 Advanced Features: Marketing & Exit-Intent (AI Assistant & WhatsApp paused from UI) */}
        {/* <AIAssistantWidget /> */}
        {/* <WhatsAppButton /> */}
        <ExitIntentModal />
        <CookieConsentBanner />
        <MarketingScripts />
      </body>
    </html>
  );
}
