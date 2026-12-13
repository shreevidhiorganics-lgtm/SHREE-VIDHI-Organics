import { NextResponse } from "next/server";
import { dataStore } from "@/lib/db/data-store";
import { ensureDatabaseHydrated } from "@/lib/db/server-sync";
import { faqs } from "@/lib/data/initial-data";
import { getSiteUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureDatabaseHydrated();
  const baseUrl = getSiteUrl();
  const categories = dataStore.getCategories();
  const products = dataStore
    .getProducts()
    .filter((p) => p.status === "PUBLISHED");
  const blogs = dataStore.getBlogs().filter((b) => b.isPublished);

  const lines: string[] = [
    "# Shree Vidhi Organics — Complete Product & Ayurveda Knowledge Base",
    "",
    "> Shree Vidhi Organics is an authentic Ayurvedic personal care and wellness brand headquartered in Varanasi, Uttar Pradesh, India. Every formulation is crafted without parabens, sulfates, silicones, mineral oil, or synthetic fragrances.",
    "",
    `- Canonical Domain: ${baseUrl}`,
    `- Concise Index: ${baseUrl}/llms.txt`,
    `- Sitemap: ${baseUrl}/sitemap.xml`,
    `- Support Email: shreevidhiorganics@gmail.com`,
    `- Shipping Policy: Flat ₹49 express shipping across India; dispatched within 24 hours.`,
    "",
    "## Categories",
    ...categories.map(
      (cat) => `### ${cat.name}\n- URL: ${baseUrl}/shop/${cat.slug}\n- Description: ${cat.description}\n`
    ),
    "## Complete Product Catalog",
    "",
  ];

  for (const p of products) {
    const price = p.variants?.[0]?.price ?? p.salePrice;
    const mrp = p.variants?.[0]?.mrp ?? p.mrp;
    const size = p.variants?.[0]?.size || p.variants?.[0]?.title || "";
    lines.push(`### ${p.name}`);
    lines.push(`- URL: ${baseUrl}/product/${p.slug}`);
    lines.push(`- SKU: ${p.sku}`);
    lines.push(`- Category: ${p.categoryName}`);
    if (size) lines.push(`- Pack Size: ${size}`);
    lines.push(`- Price: ₹${price} (MRP ₹${mrp})`);
    lines.push(`- Availability: ${p.stock > 0 ? "In Stock" : "Out of Stock"}`);
    if (p.rating > 0) {
      lines.push(`- Customer Rating: ${p.rating}/5 (${p.reviewCount} reviews)`);
    }
    lines.push(`- Summary: ${p.shortDesc}`);
    if (p.keyBenefits?.length) {
      lines.push(`- Key Benefits: ${p.keyBenefits.join("; ")}`);
    }
    if (p.ingredientsText) {
      lines.push(`- Ingredients: ${p.ingredientsText}`);
    }
    if (p.howToUse) {
      lines.push(`- How to Use: ${p.howToUse}`);
    }
    if (p.whoItIsFor) {
      lines.push(`- Who It Is For: ${p.whoItIsFor}`);
    }
    if (p.storageInfo) {
      lines.push(`- Storage: ${p.storageInfo}`);
    }
    lines.push("");
  }

  lines.push("## Frequently Asked Questions (Q&A)");
  lines.push("");
  for (const faq of faqs) {
    lines.push(`### Q: ${faq.question}`);
    lines.push(`A: ${faq.answer}`);
    lines.push("");
  }

  if (blogs.length > 0) {
    lines.push("## Ayurvedic Journal Articles");
    lines.push("");
    for (const post of blogs) {
      lines.push(`- [${post.title}](${baseUrl}/blog/${post.slug}): ${post.excerpt}`);
    }
    lines.push("");
  }

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
