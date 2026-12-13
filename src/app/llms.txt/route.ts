import { NextResponse } from "next/server";
import { dataStore } from "@/lib/db/data-store";
import { ensureDatabaseHydrated } from "@/lib/db/server-sync";
import { getSiteUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureDatabaseHydrated();
  const baseUrl = getSiteUrl();
  const categories = dataStore.getCategories();
  const products = dataStore
    .getProducts()
    .filter((p) => p.status === "PUBLISHED");

  const lines: string[] = [
    "# Shree Vidhi Organics",
    "",
    "> Varanasi-based 100% pure Ayurvedic and natural personal care brand offering chemical-free herbal powders, ubtan face packs, cold-pressed oils, and wellness supplements across India.",
    "",
    `- Website: ${baseUrl}`,
    `- Location: N15/170 A Badi Gaibi Chauraha, Birdopur, Varanasi, Uttar Pradesh 221010, India`,
    `- Customer Care: shreevidhiorganics@gmail.com`,
    `- Shipping: Pan-India express delivery (flat ₹49 shipping, dispatched within 24 hours)`,
    `- Payment Methods: UPI, Cards, NetBanking (Razorpay), and Cash on Delivery (COD)`,
    `- Full AI Knowledge Base: ${baseUrl}/llms-full.txt`,
    "",
    "## Key Store Pages",
    `- [Home](${baseUrl}/): Featured Ayurvedic formulations, bestsellers, and brand overview`,
    `- [Our Story](${baseUrl}/our-story): Brand heritage, Varanasi sourcing, and purity standards`,
    `- [Frequently Asked Questions](${baseUrl}/faq): Answers on purity, usage rituals, shipping, and payments`,
    `- [Ayurvedic Journal](${baseUrl}/blog): Educational guides on traditional herbs and skincare`,
    `- [Shipping Policy](${baseUrl}/shipping-policy): Dispatch timelines and pan-India delivery terms`,
    `- [Return Policy](${baseUrl}/return-policy): Quality guarantee and return guidelines`,
    `- [Contact Us](${baseUrl}/contact): Customer support and wholesale inquiries`,
    "",
    "## Product Categories",
    ...categories.map(
      (cat) => `- [${cat.name}](${baseUrl}/shop/${cat.slug}): ${cat.description}`
    ),
    "",
    `## Published Products (${products.length})`,
    ...products.map((p) => {
      const price = p.variants?.[0]?.price ?? p.salePrice;
      const mrp = p.variants?.[0]?.mrp ?? p.mrp;
      const stockLabel = p.stock > 0 ? "In Stock" : "Out of Stock";
      return `- [${p.name}](${baseUrl}/product/${p.slug}) (SKU: ${p.sku} | ${p.categoryName} | ₹${price} MRP ₹${mrp} | ${stockLabel}): ${p.shortDesc}`;
    }),
    "",
  ];

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
