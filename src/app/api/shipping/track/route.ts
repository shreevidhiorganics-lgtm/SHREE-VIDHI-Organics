import { NextRequest, NextResponse } from "next/server";
import { dataStore } from "@/lib/db/data-store";
import { trackShiprocketOrder } from "@/lib/shipping/shiprocket";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { ensureDatabaseHydrated } from "@/lib/db/server-sync";

export async function GET(req: NextRequest) {
  try {
    const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rateLimit = checkRateLimit(`track_lookup:${clientIp}`, 20, 5 * 60 * 1000);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Too many tracking requests. Please wait a moment." },
        { status: 429 }
      );
    }

    await ensureDatabaseHydrated({ force: true });

    const { searchParams } = new URL(req.url);
    const orderNumber = searchParams.get("orderNumber")?.trim();
    const awb = searchParams.get("awb")?.trim();
    const lookupRef = orderNumber || awb;

    if (!lookupRef) {
      return NextResponse.json(
        { error: "Order Number or Tracking Number is required." },
        { status: 400 }
      );
    }

    // Lookup order by orderNumber, order ID, trackingNumber (AWB), or Shiprocket order ID
    const cleanRef = lookupRef.toLowerCase();
    const allOrders = dataStore.getOrders();
    const order =
      allOrders.find(
        (o) =>
          o.orderNumber.toLowerCase() === cleanRef ||
          o.id.toLowerCase() === cleanRef ||
          (o.trackingNumber && o.trackingNumber.toLowerCase() === cleanRef) ||
          (o.shiprocketOrderId && String(o.shiprocketOrderId).toLowerCase() === cleanRef)
      ) || null;

    if (!order) {
      return NextResponse.json(
        {
          error: `No record found for "${lookupRef}". Please check your order reference or AWB number.`,
        },
        { status: 404 }
      );
    }

    // Get live tracking status from Shiprocket
    const trackingInfo = await trackShiprocketOrder(order);

    return NextResponse.json({
      success: true,
      tracking: trackingInfo,
      order: {
        orderNumber: order.orderNumber,
        status: order.status,
        createdAt: order.createdAt,
        total: order.total,
        paymentMethod: order.paymentMethod,
        // Privacy Defense: Mask personal address details in public tracking response
        shippingAddress: {
          city: order.shippingAddress.city,
          state: order.shippingAddress.state,
          pinCode: order.shippingAddress.pinCode ? `${order.shippingAddress.pinCode.slice(0, 3)}***` : "",
        },
        items: order.items.map((i, idx) => ({
          id: i.id || `item-${idx}`,
          productName: i.productName,
          quantity: i.quantity,
          variantTitle: i.variantTitle,
          total: typeof i.total === "number" ? i.total : (i.price || 0) * (i.quantity || 1),
        })),
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to retrieve live shipment tracking." },
      { status: 500 }
    );
  }
}

