"use client";

import React, { useState, useEffect } from "react";
import {
  BellRing,
  ExternalLink,
  RefreshCw,
  CheckCircle2,
  Clock,
  AlertCircle,
  Truck,
} from "lucide-react";
import { MarketplaceOrderSummary, OrderChannel } from "@/types";
import { FULFILLMENT_PORTALS } from "@/lib/marketplaces/channels";
import { formatPrice, formatDate } from "@/lib/utils";
import { useUIStore } from "@/store/ui-store";

interface ChannelStatusInfo {
  configured: boolean;
  status: string;
  message: string;
  portalUrl: string;
  portalLabel: string;
}

interface MarketplacesResponse {
  channels: {
    website: ChannelStatusInfo;
    flipkart: ChannelStatusInfo;
    amazon: ChannelStatusInfo;
  };
  pendingOrders: MarketplaceOrderSummary[];
  syncedAt: string;
}

export function PendingDispatchNotice() {
  const { addToast } = useUIStore();
  const [data, setData] = useState<MarketplacesResponse | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  const loadSnapshot = async (isManual = false) => {
    setIsSyncing(true);
    try {
      const res = await fetch("/api/admin/marketplaces", {
        method: isManual ? "POST" : "GET",
      });
      if (!res.ok) return;
      const json = await res.json();
      setData(json);
      if (isManual) {
        addToast("Marketplace & pending dispatch notice refreshed.", "success");
      }
    } catch {
      if (isManual) addToast("Failed to sync marketplace channels.", "error");
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    loadSnapshot(false);
  }, []);

  const pendingOrders = data?.pendingOrders || [];
  const channels = data?.channels;

  const renderStatusPill = (name: string, info?: ChannelStatusInfo) => {
    if (!info) return null;
    const isOk = info.status === "CONNECTED";
    const isPending = info.status === "PENDING_APPROVAL";
    return (
      <a
        href={info.portalUrl}
        target="_blank"
        rel="noopener noreferrer"
        title={info.message}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-all hover:opacity-90 ${
          isOk
            ? "bg-emerald-50 text-emerald-800 border-emerald-200"
            : isPending
            ? "bg-amber-50 text-amber-800 border-amber-200"
            : "bg-gray-50 text-gray-700 border-gray-200"
        }`}
      >
        {isOk ? (
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
        ) : isPending ? (
          <Clock className="w-3.5 h-3.5 text-amber-600" />
        ) : (
          <AlertCircle className="w-3.5 h-3.5 text-gray-500" />
        )}
        <span>
          {name}:{" "}
          {isOk
            ? "Connected"
            : isPending
            ? "Pending Approval"
            : info.configured
            ? "Check Config"
            : "Portal Link Ready"}
        </span>
        <ExternalLink className="w-3 h-3 opacity-70" />
      </a>
    );
  };

  const getBadgeStyle = (ch: OrderChannel) =>
    FULFILLMENT_PORTALS[ch]?.badgeClass || "bg-gray-50 text-gray-700 border-gray-200";

  return (
    <section className="bg-white rounded-3xl border border-amber-200/80 shadow-sm overflow-hidden">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#18231C] to-[#233629] text-white px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-300/30 flex items-center justify-center shrink-0">
            <BellRing className="w-5 h-5 text-[#D8B980]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-serif font-bold text-base sm:text-lg text-[#FAF8F5]">
                Dispatch Notice &amp; Recommended Fulfillment Portals
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-400 text-[#18231C]">
                {pendingOrders.length} To Schedule
              </span>
            </div>
            <p className="text-[11px] text-[#C2CDC5] mt-0.5">
              Orders placed across Website (Shiprocket), Amazon (Seller Central), and Flipkart (Seller Hub) awaiting pickup scheduling.
            </p>
          </div>
        </div>

        <button
          onClick={() => loadSnapshot(true)}
          disabled={isSyncing}
          className="inline-flex items-center gap-1.5 bg-[#D8B980] hover:bg-[#c9a86b] text-[#18231C] font-bold text-xs px-4 py-2 rounded-xl transition-all shrink-0 disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin" : ""}`} />
          <span>{isSyncing ? "Syncing..." : "Sync Marketplaces"}</span>
        </button>
      </div>

      {/* Channel Status & Quick Portal Links */}
      <div className="px-6 py-3.5 bg-[#FAF8F5] border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {renderStatusPill("Website / Shiprocket", channels?.website)}
          {renderStatusPill("Flipkart API", channels?.flipkart)}
          {renderStatusPill("Amazon SP-API", channels?.amazon)}
        </div>

        {data?.syncedAt && (
          <span className="text-[11px] text-muted-foreground">
            Last checked: {new Date(data.syncedAt).toLocaleTimeString("en-IN")}
          </span>
        )}
      </div>

      {/* Flipkart Pending / Amazon Info Notice if applicable */}
      {(channels?.flipkart?.status === "PENDING_APPROVAL" ||
        channels?.flipkart?.status === "ERROR" ||
        channels?.amazon?.status === "ERROR") && (
        <div className="px-6 py-2.5 bg-amber-50/80 border-b border-amber-100 text-[11px] text-amber-900 space-y-1">
          {channels?.flipkart?.status !== "CONNECTED" &&
            channels?.flipkart?.status !== "NOT_CONFIGURED" && (
              <p>
                <strong>Flipkart:</strong> {channels.flipkart.message}
              </p>
            )}
          {channels?.amazon?.status === "ERROR" && (
            <p>
              <strong>Amazon:</strong> {channels.amazon.message}
            </p>
          )}
        </div>
      )}

      {/* Pending Orders List */}
      <div className="p-6">
        {pendingOrders.length === 0 ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-emerald-50/60 border border-emerald-200/70 rounded-2xl p-4">
            <div className="flex items-center gap-3 text-xs text-emerald-900">
              <Truck className="w-5 h-5 text-emerald-700 shrink-0" />
              <div>
                <strong className="block">All caught up! No unscheduled orders pending right now.</strong>
                <span className="text-[11px] text-emerald-800/80">
                  Use the direct portal links above anytime to schedule pickups on Shiprocket, Amazon, or Flipkart.
                </span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {(["WEBSITE", "AMAZON", "FLIPKART"] as OrderChannel[]).map((ch) => (
                <a
                  key={ch}
                  href={FULFILLMENT_PORTALS[ch].appUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-white border border-gray-200 hover:border-forest-700 text-forest-950 font-semibold text-[11px] px-3 py-1.5 rounded-lg transition-all"
                >
                  <span>{FULFILLMENT_PORTALS[ch].appLabel}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              ))}
            </div>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {pendingOrders.map((order) => (
              <div
                key={`${order.channel}-${order.externalOrderId}`}
                className="py-3.5 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getBadgeStyle(
                        order.channel
                      )}`}
                    >
                      {FULFILLMENT_PORTALS[order.channel].name}
                    </span>
                    <span className="font-mono font-bold text-xs text-forest-950">
                      #{order.externalOrderId}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                      {order.status}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      {formatDate(order.orderDate)}
                    </span>
                  </div>
                  <p className="text-xs text-forest-950 font-medium">
                    {order.customerName}
                    {order.city ? ` • ${order.city}${order.state ? `, ${order.state}` : ""}` : ""} —{" "}
                    <span className="font-bold">{formatPrice(order.total)}</span>
                  </p>
                  <p className="text-[11px] text-muted-foreground line-clamp-1">
                    {order.itemsSummary} • <em>{order.fulfillmentMode}</em>
                  </p>
                </div>

                <a
                  href={order.appUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 bg-forest-900 hover:bg-forest-800 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all shrink-0 shadow-sm"
                >
                  <span>{order.appLabel}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
