import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/security/rate-limit";

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(req: NextRequest) {
  try {
    const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rateLimit = checkRateLimit(`contact_form:${clientIp}`, 5, 15 * 60 * 1000);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Too many inquiries sent. Please wait a few minutes before trying again." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const name = String(body?.name || "").trim().slice(0, 120);
    const email = String(body?.email || "").trim().slice(0, 160);
    const phone = String(body?.phone || "").trim().slice(0, 25);
    const subject = String(body?.subject || "General Inquiry").trim().slice(0, 160);
    const message = String(body?.message || "").trim().slice(0, 2000);

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Name, email, and message are required." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    const apiKey = process.env.RESEND_API_KEY?.trim();
    const fromEmail = process.env.EMAIL_FROM || "Shree Vidhi Organics <orders@shreevidhiorganics.com>";
    const supportEmail = "shreevidhiorganics@gmail.com";

    if (!apiKey || apiKey === "re_your_resend_api_key_here") {
      console.log(`[Contact:MOCK] Inquiry from ${name} <${email}>: ${subject}`);
      return NextResponse.json({
        success: true,
        message: "Inquiry received by our Varanasi care team.",
      });
    }

    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #FAF8F5; padding: 24px; color: #18231C; border: 1px solid #EDE7DD; border-radius: 12px;">
        <h2 style="font-family: Georgia, serif; color: #1C3F26; margin-top: 0;">New Website Inquiry</h2>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Phone:</strong> ${escapeHtml(phone || "Not provided")}</p>
        <p><strong>Category:</strong> ${escapeHtml(subject)}</p>
        <hr style="border: none; border-top: 1px solid #EDE7DD; margin: 16px 0;" />
        <p style="white-space: pre-wrap; line-height: 1.6;">${escapeHtml(message)}</p>
      </div>
    `;

    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [supportEmail],
        reply_to: email,
        subject: `[Contact] ${subject} — ${name}`,
        html,
      }),
    });

    if (!resendRes.ok) {
      const errData = await resendRes.json().catch(() => ({}));
      console.error("[Contact:Resend] Failed to send inquiry:", errData);
      return NextResponse.json(
        { error: "Unable to dispatch your message right now. Please email shreevidhiorganics@gmail.com." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Your message has been sent to our Varanasi care team.",
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to process your inquiry." },
      { status: 500 }
    );
  }
}
