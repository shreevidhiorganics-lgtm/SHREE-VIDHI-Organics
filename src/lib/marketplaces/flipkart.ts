import { MarketplaceOrderSummary } from "@/types";
import { FULFILLMENT_PORTALS } from "@/lib/marketplaces/channels";

export interface MarketplaceFetchResult {
  channel: "FLIPKART";
  configured: boolean;
  status: "CONNECTED" | "PENDING_APPROVAL" | "NOT_CONFIGURED" | "ERROR";
  message: string;
  orders: MarketplaceOrderSummary[];
}

export function isFlipkartConfigured(): boolean {
  return Boolean(
    process.env.FLIPKART_APP_ID?.trim() &&
      process.env.FLIPKART_APP_SECRET?.trim()
  );
}

export async function fetchFlipkartPendingOrders(): Promise<MarketplaceFetchResult> {
  if (!isFlipkartConfigured()) {
    return {
      channel: "FLIPKART",
      configured: false,
      status: "NOT_CONFIGURED",
      message: "Add FLIPKART_APP_ID and FLIPKART_APP_SECRET to .env to enable Flipkart sync.",
      orders: [],
    };
  }

  const appId = process.env.FLIPKART_APP_ID!.trim();
  const appSecret = process.env.FLIPKART_APP_SECRET!.trim();
  const basicAuth = Buffer.from(`${appId}:${appSecret}`).toString("base64");

  try {
    const tokenRes = await fetch(
      "https://api.flipkart.net/oauth-service/oauth/token?grant_type=client_credentials&scope=Seller_Api",
      {
        method: "GET",
        headers: {
          Authorization: `Basic ${basicAuth}`,
          Accept: "application/json",
        },
        cache: "no-store",
      }
    );

    const tokenData = await tokenRes.json().catch(() => ({}));
    if (!tokenRes.ok || !tokenData.access_token) {
      const desc = String(tokenData.error_description || tokenData.error || "Authorization failed");
      const isPending = desc.toLowerCase().includes("not in approved state");
      return {
        channel: "FLIPKART",
        configured: true,
        status: isPending ? "PENDING_APPROVAL" : "ERROR",
        message: isPending
          ? "Flipkart Self Access app is currently Pending approval in api.flipkart.net. Once Approved, orders will sync automatically."
          : `Flipkart OAuth error (${tokenRes.status}): ${desc}`,
        orders: [],
      };
    }

    const ordersRes = await fetch("https://api.flipkart.net/sellers/v3/orders/search", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        filter: {
          states: ["APPROVED", "PACKED", "READY_TO_DISPATCH"],
        },
        pagination: { pageSize: 25 },
      }),
      cache: "no-store",
    });

    const ordersData = await ordersRes.json().catch(() => ({}));
    if (!ordersRes.ok) {
      return {
        channel: "FLIPKART",
        configured: true,
        status: "ERROR",
        message: `Flipkart Orders API error (${ordersRes.status}). Verify Seller_Api Orders scope is enabled.`,
        orders: [],
      };
    }

    const portal = FULFILLMENT_PORTALS.FLIPKART;
    const rawItems = Array.isArray(ordersData.orderItems) ? ordersData.orderItems : [];
    const orders: MarketplaceOrderSummary[] = rawItems.map((item: any) => ({
      externalOrderId: String(item.orderId || item.orderItemId || "FK-ORDER"),
      channel: "FLIPKART",
      orderDate: String(item.orderDate || new Date().toISOString()),
      status: String(item.status || "APPROVED"),
      customerName: String(item.buyerDetails?.firstName || "Flipkart Buyer"),
      city: item.shippingAddress?.city,
      state: item.shippingAddress?.state,
      total: Number(item.priceComponents?.totalPrice || item.priceComponents?.sellingPrice || 0),
      itemsSummary: `${item.title || item.sku || "Product"} × ${item.quantity || 1}`,
      fulfillmentMode: String(item.dispatchByDate ? "Flipkart Logistics" : "Flipkart"),
      appUrl: portal.appUrl,
      appLabel: portal.appLabel,
    }));

    return {
      channel: "FLIPKART",
      configured: true,
      status: "CONNECTED",
      message: `Connected to Flipkart Seller API (${orders.length} pending order item${orders.length === 1 ? "" : "s"}).`,
      orders,
    };
  } catch (err: any) {
    return {
      channel: "FLIPKART",
      configured: true,
      status: "ERROR",
      message: err?.message || "Failed to reach Flipkart Seller API.",
      orders: [],
    };
  }
}
