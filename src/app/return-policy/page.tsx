import React from "react";

export const metadata = {
  title: "Cancellation & Return Policy",
  description:
    "Return, exchange, and order cancellation policy for Shree Vidhi Organics orders across India. Returns and exchanges are not accepted.",
  alternates: { canonical: "/return-policy" },
};

export default function ReturnPolicyPage() {
  return (
    <div className="bg-[#FAF8F5] min-h-screen py-16 sm:py-24">
      <div className="container mx-auto px-4 sm:px-6 max-w-3xl bg-white/90 p-8 sm:p-14 rounded-3xl sm:rounded-[2.5rem] border border-[#EDE7DD] shadow-[0_4px_24px_-4px_rgba(28,37,30,0.03)] space-y-10">
        <div className="space-y-2">
          <span className="text-[10px] font-medium uppercase tracking-[0.25em] text-[#8C6D32] block">
            Customer Assurance • India
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#18231C]">
            Cancellation &amp; Return Policy
          </h1>
          <p className="text-xs text-[#6C766F] font-light">
            Last Updated: December 2026 • Applicable across India
          </p>
        </div>

        <div className="space-y-8 text-xs sm:text-sm text-[#4A544E] leading-relaxed font-light">
          <section className="space-y-3">
            <h2 className="font-serif font-normal text-lg sm:text-xl text-[#18231C]">
              1. Returns &amp; Exchanges Not Accepted
            </h2>
            <p>
              Due to the pure, chemical-free, and personal-care/botanical nature of our small-batch Ayurvedic formulations,{" "}
              <strong className="font-medium text-[#18231C]">
                returns are not accepted
              </strong>{" "}
              and{" "}
              <strong className="font-medium text-[#18231C]">
                exchanges are not accepted
              </strong>{" "}
              for orders delivered in India. All sales are final once dispatched.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-serif font-normal text-lg sm:text-xl text-[#18231C]">
              2. Order Cancellations (Before Dispatch)
            </h2>
            <p>
              Orders may be cancelled before dispatch from our Varanasi sanctuary by reaching out to our support team at{" "}
              <a
                href="mailto:shreevidhiorganics@gmail.com"
                className="text-[#18231C] underline font-medium"
              >
                shreevidhiorganics@gmail.com
              </a>
              . Once an order is dispatched, cancellation is no longer possible.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-serif font-normal text-lg sm:text-xl text-[#18231C]">
              3. Support &amp; Inquiries
            </h2>
            <p>
              For any questions prior to ordering regarding ingredients, usage, or suitability, please contact us at{" "}
              <a
                href="mailto:shreevidhiorganics@gmail.com"
                className="text-[#18231C] underline font-medium"
              >
                shreevidhiorganics@gmail.com
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
