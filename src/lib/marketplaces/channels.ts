import { Order, OrderChannel } from "@/types";

export const FULFILLMENT_PORTALS: Record<
  OrderChannel,
  {
    name: string;
    appLabel: string;
    appUrl: string;
    fulfillmentNote: string;
    badgeClass: string;
  }
> = {
  WEBSITE: {
    name: "Website",
    appLabel: "Open Shiprocket",
    appUrl: "https://app.shiprocket.in/seller/orders/new",
    fulfillmentNote: "Schedule pickup via Shiprocket",
    badgeClass: "bg-forest-50 text-forest-800 border-forest-200",
  },
  AMAZON: {
    name: "Amazon",
    appLabel: "Open Amazon Seller Central",
    appUrl: "https://sellercentral.amazon.in/orders-v3/mfn/unshipped",
    fulfillmentNote: "Ship via Amazon Easy Ship / FBA",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  FLIPKART: {
    name: "Flipkart",
    appLabel: "Open Flipkart Seller Hub",
    appUrl: "https://seller.flipkart.com/index.html#dashboard/fbflite-orders/pending",
    fulfillmentNote: "Ship via Flipkart Logistics (Ekart)",
    badgeClass: "bg-blue-50 text-blue-800 border-blue-200",
  },
};

export function getOrderChannel(order: Pick<Order, "channel" | "orderNumber" | "notes">): OrderChannel {
  if (order.channel) return order.channel;
  const num = (order.orderNumber || "").toUpperCase();
  const notes = (order.notes || "").toUpperCase();
  if (num.startsWith("AMZ-") || notes.includes("[AMAZON]")) return "AMAZON";
  if (num.startsWith("FK-") || notes.includes("[FLIPKART]")) return "FLIPKART";
  return "WEBSITE";
}

export function isOrderPendingSchedule(order: Order): boolean {
  const pendingStatuses = new Set(["PLACED", "CONFIRMED", "PROCESSING", "PACKED"]);
  if (!pendingStatuses.has(order.status)) return false;
  const channel = getOrderChannel(order);
  if (channel === "WEBSITE" && order.trackingNumber) return false;
  return true;
}
