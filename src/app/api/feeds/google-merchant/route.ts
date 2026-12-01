import { NextResponse } from "next/server";
import { dataStore } from "@/lib/db/data-store";
import { ensureDatabaseHydrated } from "@/lib/db/server-sync";
import { getSiteUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

/**
 * Generates Google Merchant Center compliant RSS 2.0 XML Product Feed
 */
export async function GET() {
  await ensureDatabaseHydrated();
  const baseUrl = getSiteUrl();

  const products = dataStore
    .getProducts()
    .filter((p) => p.status === "PUBLISHED");

  const xmlItems = products
    .map((p) => {
      const productUrl = `${baseUrl}/product/${p.slug}`;
      const imageUrl = p.images[0]?.url?.startsWith("http")
        ? p.images[0].url
        : `${baseUrl}${p.images[0]?.url || "/pictures/products/placeholder.png"}`;

      const additionalImages = (p.images || [])
        .slice(1, 5)
        .map((img) => {
          const absUrl = img.url.startsWith("http") ? img.url : `${baseUrl}${img.url}`;
          return `\n      <g:additional_image_link>${escapeXml(absUrl)}</g:additional_image_link>`;
        })
        .join("");

      const title = escapeXml(p.name);
      const desc = escapeXml(p.shortDesc || p.description.slice(0, 300));
      const hasDiscount = p.mrp > p.salePrice;
      const regularPrice = `${hasDiscount ? p.mrp : p.salePrice}.00 INR`;
      const salePriceTag = hasDiscount
        ? `\n      <g:sale_price>${p.salePrice}.00 INR</g:sale_price>`
        : "";
      const availability = p.stock > 0 ? "in_stock" : "out_of_stock";
      const category = escapeXml(p.categoryName || "Health & Beauty > Personal Care > Hair Care");

      return `
    <item>
      <g:id>${escapeXml(p.id)}</g:id>
      <g:mpn>${escapeXml(p.sku)}</g:mpn>
      <g:identifier_exists>false</g:identifier_exists>
      <g:title>${title}</g:title>
      <g:description>${desc}</g:description>
      <g:link>${escapeXml(productUrl)}</g:link>
      <g:image_link>${escapeXml(imageUrl)}</g:image_link>${additionalImages}
      <g:condition>new</g:condition>
      <g:availability>${availability}</g:availability>
      <g:price>${regularPrice}</g:price>${salePriceTag}
      <g:brand>Shree Vidhi Organics</g:brand>
      <g:product_type>${category}</g:product_type>
      <g:google_product_category>469</g:google_product_category>
      <g:shipping>
        <g:country>IN</g:country>
        <g:service>Express Courier</g:service>
        <g:price>49.00 INR</g:price>
      </g:shipping>
    </item>`;
    })
    .join("");

  const feedXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>Shree Vidhi Organics Product Catalog</title>
    <link>${escapeXml(baseUrl)}</link>
    <description>Authentic Ayurvedic formulations, wild-harvested herbs, and traditional Ubtans from Varanasi.</description>
${xmlItems}
  </channel>
</rss>`;

  return new NextResponse(feedXml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200",
    },
  });
}

function escapeXml(unsafe: string): string {
  return String(unsafe || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
