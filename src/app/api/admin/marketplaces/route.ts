import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/auth";
import { dataStore } from "@/lib/db/data-store";
import { ensureDatabaseHydrated } from "@/lib/db/server-sync";
import { fetchShiprocketPendingOrders } from "@/lib/shipping/shiprocket";
import { fetchFlipkartPendingOrders } from "@/lib/marketplaces/flipkart";
import { fetchAmazonPendingOrders } from "@/lib/marketplaces/amazon";
import { FULFILLMENT_PORTALS, getOrderChannel, isOrderPendingSchedule } from "@/lib/marketplaces/channels";
import { MarketplaceOrderSummary } from "@/types";

export const dynamic = "force-dynamic";

async function buildMarketplaceSnapshot() {
  await ensureDatabaseHydrated({ force: true });

  const allOrders = dataStore.getOrders();
  const dbPendingMap = new Map<string, MarketplaceOrderSummary>();
  for (const o of allOrders.filter((ord) => isOrderPendingSchedule(ord))) {
    const ch = getOrderChannel(o);
    const portal = FULFILLMENT_PORTALS[ch];
    dbPendingMap.set(o.orderNumber.toUpperCase(), {
      externalOrderId: o.orderNumber,
      channel: ch,
      orderDate: o.createdAt,
      status: o.status,
      customerName: o.shippingAddress.fullName,
      city: o.shippingAddress.city,
      state: o.shippingAddress.state,
      total: o.total,
      itemsSummary: o.items.map((i) => `${i.productName} × ${i.quantity}`).join(", "),
      fulfillmentMode: portal.fulfillmentNote,
      appUrl: portal.appUrl,
      appLabel: portal.appLabel,
    });
  }

  const [shiprocketRes, flipkartRes, amazonRes] = await Promise.all([
    fetchShiprocketPendingOrders(),
    fetchFlipkartPendingOrders(),
    fetchAmazonPendingOrders(),
  ]);

  // Merge live Shiprocket pending orders (preferring Shiprocket's live status like READY TO SHIP)
  for (const srOrd of shiprocketRes.orders) {
    dbPendingMap.set(srOrd.externalOrderId.toUpperCase(), srOrd);
  }

  const combinedPending = [
    ...Array.from(dbPendingMap.values()),
    ...flipkartRes.orders,
    ...amazonRes.orders,
  ].sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime());

  return {
    channels: {
      website: {
        configured: shiprocketRes.configured,
        status: shiprocketRes.status,
        message: shiprocketRes.message,
        portalUrl: FULFILLMENT_PORTALS.WEBSITE.appUrl,
        portalLabel: FULFILLMENT_PORTALS.WEBSITE.appLabel,
      },
      flipkart: {
        configured: flipkartRes.configured,
        status: flipkartRes.status,
        message: flipkartRes.message,
        portalUrl: FULFILLMENT_PORTALS.FLIPKART.appUrl,
        portalLabel: FULFILLMENT_PORTALS.FLIPKART.appLabel,
      },
      amazon: {
        configured: amazonRes.configured,
        status: amazonRes.status,
        message: amazonRes.message,
        portalUrl: FULFILLMENT_PORTALS.AMAZON.appUrl,
        portalLabel: FULFILLMENT_PORTALS.AMAZON.appLabel,
      },
    },
    pendingOrders: combinedPending,
    syncedAt: new Date().toISOString(),
  };
}

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const snapshot = await buildMarketplaceSnapshot();
  return NextResponse.json(snapshot);
}

export async function POST() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const snapshot = await buildMarketplaceSnapshot();
  return NextResponse.json({
    success: true,
    ...snapshot,
  });
}
