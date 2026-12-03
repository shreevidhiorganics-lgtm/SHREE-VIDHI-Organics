import { MarketplaceOrderSummary } from "@/types";
import { FULFILLMENT_PORTALS } from "@/lib/marketplaces/channels";

export interface AmazonFetchResult {
  channel: "AMAZON";
  configured: boolean;
  status: "CONNECTED" | "NOT_CONFIGURED" | "ERROR";
  message: string;
  orders: MarketplaceOrderSummary[];
}

export function isAmazonConfigured(): boolean {
  return Boolean(
    process.env.AMAZON_LWA_CLIENT_ID?.trim() &&
      process.env.AMAZON_LWA_CLIENT_SECRET?.trim() &&
      process.env.AMAZON_REFRESH_TOKEN?.trim()
  );
}

export async function fetchAmazonPendingOrders(): Promise<AmazonFetchResult> {
  if (!isAmazonConfigured()) {
    return {
      channel: "AMAZON",
      configured: false,
      status: "NOT_CONFIGURED",
      message:
        "Add AMAZON_LWA_CLIENT_ID, AMAZON_LWA_CLIENT_SECRET, and AMAZON_REFRESH_TOKEN to .env to enable Amazon SP-API sync.",
      orders: [],
    };
  }

  try {
    const tokenRes = await fetch("https://api.amazon.com/auth/o2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: process.env.AMAZON_REFRESH_TOKEN!.trim(),
        client_id: process.env.AMAZON_LWA_CLIENT_ID!.trim(),
        client_secret: process.env.AMAZON_LWA_CLIENT_SECRET!.trim(),
      }),
      cache: "no-store",
    });

    const tokenData = await tokenRes.json().catch(() => ({}));
    if (!tokenRes.ok || !tokenData.access_token) {
      return {
        channel: "AMAZON",
        configured: true,
        status: "ERROR",
        message: `Amazon LWA token error (${tokenRes.status}): ${tokenData.error_description || tokenData.error || "Failed"}`,
        orders: [],
      };
    }

    const marketplaceId = process.env.AMAZON_MARKETPLACE_ID?.trim() || "A21TJRUUN4KGV";
    const createdAfter = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString();
    const spUrl = `https://sellingpartnerapi-eu.amazon.com/orders/v0/orders?MarketplaceIds=${encodeURIComponent(
      marketplaceId
    )}&OrderStatuses=Unshipped,PartiallyShipped&CreatedAfter=${encodeURIComponent(createdAfter)}`;

    const ordersRes = await fetch(spUrl, {
      method: "GET",
      headers: {
        "x-amz-access-token": tokenData.access_token,
        Accept: "application/json",
      },
      cache: "no-store",
    });

    const ordersData = await ordersRes.json().catch(() => ({}));
    if (!ordersRes.ok) {
      const errMsg = ordersData?.errors?.[0]?.message || `HTTP ${ordersRes.status}`;
      return {
        channel: "AMAZON",
        configured: true,
        status: "ERROR",
        message: `Amazon SP-API error: ${errMsg}`,
        orders: [],
      };
    }

    const portal = FULFILLMENT_PORTALS.AMAZON;
    const rawOrders = Array.isArray(ordersData?.payload?.Orders) ? ordersData.payload.Orders : [];
    const orders: MarketplaceOrderSummary[] = rawOrders.map((o: any) => ({
      externalOrderId: String(o.AmazonOrderId || "AMZ-ORDER"),
      channel: "AMAZON",
      orderDate: String(o.PurchaseDate || new Date().toISOString()),
      status: String(o.OrderStatus || "Unshipped"),
      customerName: String(o.BuyerInfo?.BuyerName || "Amazon Buyer"),
      city: o.ShippingAddress?.City,
      state: o.ShippingAddress?.StateOrRegion,
      total: Number(o.OrderTotal?.Amount || 0),
      itemsSummary: `${o.NumberOfItemsUnshipped || 1} item(s) pending`,
      fulfillmentMode: String(o.FulfillmentChannel === "AFN" ? "Amazon FBA" : "Amazon Easy Ship / MFN"),
      appUrl: portal.appUrl,
      appLabel: portal.appLabel,
    }));

    return {
      channel: "AMAZON",
      configured: true,
      status: "CONNECTED",
      message: `Connected to Amazon SP-API (${orders.length} unshipped order${orders.length === 1 ? "" : "s"}).`,
      orders,
    };
  } catch (err: any) {
    return {
      channel: "AMAZON",
      configured: true,
      status: "ERROR",
      message: err?.message || "Failed to reach Amazon SP-API.",
      orders: [],
    };
  }
}
