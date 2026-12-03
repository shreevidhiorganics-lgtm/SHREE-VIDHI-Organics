"use client";

import React, { useState, useEffect } from "react";
import {
  ExternalLink,
  RefreshCw,
  CheckCircle2,
  Clock,
  AlertCircle,
  ShoppingBag,
  Truck,
  Package,
  BarChart3,
  KeyRound,
} from "lucide-react";
import { MarketplaceOrderSummary } from "@/types";
import { formatPrice, formatDate } from "@/lib/utils";
import { useUIStore } from "@/store/ui-store";

interface ChannelConfig {
  title: string;
  subtitle: string;
  apiName: string;
  fulfillmentText: string;
  endpointInfo: string;
  envKeys: string[];
  portalLinks: { label: string; description: string; url: string }[];
}

const CHANNEL_CONFIG: Record<"AMAZON" | "FLIPKART", ChannelConfig> = {
  AMAZON: {
    title: "Amazon India Seller Portal",
    subtitle: "Live Amazon SP-API order sync, Easy Ship / FBA status, and direct Seller Central quick links.",
    apiName: "Amazon SP-API (Orders v0 • Marketplace A21TJRUUN4KGV)",
    fulfillmentText: "Orders are delivered directly by Amazon Easy Ship / FBA. Use Seller Central links below to schedule handovers.",
    endpointInfo: "sellingpartnerapi-eu.amazon.com/orders/v0/orders",
    envKeys: [
      "AMAZON_LWA_CLIENT_ID",
      "AMAZON_LWA_CLIENT_SECRET",
      "AMAZON_REFRESH_TOKEN",
      "AMAZON_SELLER_ID (optional)",
    ],
    portalLinks: [
      {
        label: "Unshipped Orders",
        description: "Schedule Easy Ship pickups & print labels",
        url: "https://sellercentral.amazon.in/orders-v3/mfn/unshipped",
      },
      {
        label: "Manage Inventory",
        description: "Update stock & pricing on Amazon.in",
        url: "https://sellercentral.amazon.in/inventory",
      },
      {
        label: "Manage Returns",
        description: "Review buyer returns & claims",
        url: "https://sellercentral.amazon.in/gp/returns/list/v2",
      },
      {
        label: "Solution Provider / Apps",
        description: "Manage SP-API LWA credentials & tokens",
        url: "https://sellercentral.amazon.in/apps/manage",
      },
    ],
  },
  FLIPKART: {
    title: "Flipkart Seller Hub Portal",
    subtitle: "Flipkart Seller API order sync, Flipkart Logistics (Ekart) status, and direct Seller Hub quick links.",
    apiName: "Flipkart Seller API v3 (Orders & Listings)",
    fulfillmentText: "Orders are delivered directly by Flipkart Logistics (Ekart). Process & generate labels in Flipkart Seller Hub.",
    endpointInfo: "api.flipkart.net/sellers/v3/orders/search",
    envKeys: ["FLIPKART_APP_ID", "FLIPKART_APP_SECRET"],
    portalLinks: [
      {
        label: "Pending Orders",
        description: "Pack, mark RTD & schedule Ekart handover",
        url: "https://seller.flipkart.com/index.html#dashboard/fbflite-orders/pending",
      },
      {
        label: "My Listings",
        description: "Manage Flipkart catalog, MRP & stock",
        url: "https://seller.flipkart.com/index.html#dashboard/listings-management",
      },
      {
        label: "Returns & Claims",
        description: "Track customer returns & SPF claims",
        url: "https://seller.flipkart.com/index.html#dashboard/returns-v2",
      },
      {
        label: "Flipkart Developer Portal",
        description: "Check Self Access app approval & scopes",
        url: "https://api.flipkart.net/",
      },
    ],
  },
};

export function MarketplaceChannelView({ channel }: { channel: "AMAZON" | "FLIPKART" }) {
  const { addToast } = useUIStore();
  const cfg = CHANNEL_CONFIG[channel];

  const [channelInfo, setChannelInfo] = useState<{
    configured: boolean;
    status: string;
    message: string;
    portalUrl: string;
    portalLabel: string;
  } | null>(null);
  const [orders, setOrders] = useState<MarketplaceOrderSummary[]>([]);
  const [syncedAt, setSyncedAt] = useState<string>("");
  const [isSyncing, setIsSyncing] = useState(false);

  const loadData = async (isManual = false) => {
    setIsSyncing(true);
    try {
      const res = await fetch("/api/admin/marketplaces", {
        method: isManual ? "POST" : "GET",
      });
      if (!res.ok) return;
      const data = await res.json();
      const chKey = channel === "AMAZON" ? "amazon" : "flipkart";
      setChannelInfo(data?.channels?.[chKey] || null);
      const list = Array.isArray(data?.pendingOrders)
        ? data.pendingOrders.filter((o: MarketplaceOrderSummary) => o.channel === channel)
        : [];
      setOrders(list);
      setSyncedAt(data?.syncedAt || "");
      if (isManual) addToast(`${cfg.title} synced.`, "success");
    } catch {
      if (isManual) addToast(`Failed to sync ${cfg.title}.`, "error");
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    loadData(false);
  }, [channel]);

  const isConnected = channelInfo?.status === "CONNECTED";
  const isPending = channelInfo?.status === "PENDING_APPROVAL";

  return (
    <div className="space-y-8 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-forest-950">{cfg.title}</h1>
          <p className="text-xs text-muted-foreground mt-1">{cfg.subtitle}</p>
        </div>

        <button
          onClick={() => loadData(true)}
          disabled={isSyncing}
          className="inline-flex items-center gap-2 bg-forest-900 hover:bg-forest-800 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition-all shrink-0 disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin" : ""}`} />
          <span>{isSyncing ? "Syncing..." : `Sync ${channel === "AMAZON" ? "Amazon" : "Flipkart"} Now`}</span>
        </button>
      </div>

      {/* Status + Fulfillment Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-gray-200 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              API Connection Status
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                isConnected
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                  : isPending
                  ? "bg-amber-50 text-amber-800 border-amber-200"
                  : "bg-gray-50 text-gray-700 border-gray-200"
              }`}
            >
              {isConnected ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              ) : isPending ? (
                <Clock className="w-3.5 h-3.5 text-amber-600" />
              ) : (
                <AlertCircle className="w-3.5 h-3.5 text-gray-500" />
              )}
              <span>{channelInfo?.status || "CHECKING..."}</span>
            </span>
          </div>

          <p className="text-xs text-forest-950 font-medium">
            {channelInfo?.message || "Checking marketplace credentials..."}
          </p>

          <div className="pt-2 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-forest-700" />
              {cfg.fulfillmentText}
            </span>
            {syncedAt && (
              <span>Last synced: {new Date(syncedAt).toLocaleTimeString("en-IN")}</span>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-forest-950">
            <KeyRound className="w-4 h-4 text-forest-700" />
            <span>API &amp; Environment Config</span>
          </div>
          <p className="text-[11px] text-muted-foreground">{cfg.apiName}</p>
          <p className="text-[11px] font-mono bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-forest-900 break-all">
            {cfg.endpointInfo}
          </p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {cfg.envKeys.map((k) => (
              <span
                key={k}
                className="text-[10px] font-mono bg-forest-50 text-forest-900 border border-forest-200 px-2 py-0.5 rounded-md"
              >
                {k}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Portal Quick Links Grid */}
      <div className="space-y-3">
        <h2 className="font-serif font-bold text-lg text-forest-950 flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-forest-700" />
          <span>Direct Portal Links</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {cfg.portalLinks.map((link) => (
            <a
              key={link.label}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-white p-5 rounded-2xl border border-gray-200 hover:border-forest-700 shadow-sm transition-all flex flex-col justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-forest-950 group-hover:text-forest-700">
                    {link.label}
                  </span>
                  <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-forest-700 shrink-0" />
                </div>
                <p className="text-[11px] text-muted-foreground">{link.description}</p>
              </div>
              <span className="text-[11px] font-semibold text-forest-800">
                Open in {channel === "AMAZON" ? "Seller Central" : "Seller Hub"} →
              </span>
            </a>
          ))}
        </div>
      </div>

      {/* Pending Orders Table */}
      <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif font-bold text-lg text-forest-950 flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-forest-700" />
            <span>Pending Orders to Schedule ({orders.length})</span>
          </h2>
        </div>

        {orders.length === 0 ? (
          <div className="py-10 text-center text-xs text-muted-foreground space-y-2">
            <Package className="w-8 h-8 text-gray-300 mx-auto" />
            <p>
              {isConnected
                ? "No unshipped orders right now."
                : "Pending orders will appear here automatically once the API connection is active."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-200 text-muted-foreground uppercase text-[10px] tracking-wider">
                  <th className="pb-3 font-semibold">Order ID</th>
                  <th className="pb-3 font-semibold">Date</th>
                  <th className="pb-3 font-semibold">Customer</th>
                  <th className="pb-3 font-semibold">Items</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold">Total</th>
                  <th className="pb-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.map((order) => (
                  <tr key={order.externalOrderId} className="hover:bg-gray-50/50">
                    <td className="py-3 font-mono font-bold text-forest-950">
                      #{order.externalOrderId}
                    </td>
                    <td className="py-3 text-muted-foreground">{formatDate(order.orderDate)}</td>
                    <td className="py-3">
                      <span className="font-semibold text-forest-950 block">{order.customerName}</span>
                      {order.city && (
                        <span className="text-[10px] text-muted-foreground">
                          {order.city}{order.state ? `, ${order.state}` : ""}
                        </span>
                      )}
                    </td>
                    <td className="py-3">{order.itemsSummary}</td>
                    <td className="py-3">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3 font-bold text-forest-950">{formatPrice(order.total)}</td>
                    <td className="py-3">
                      <a
                        href={order.appUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 bg-forest-900 hover:bg-forest-800 text-white font-bold text-[11px] px-3 py-1.5 rounded-lg"
                      >
                        <span>{order.appLabel}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
