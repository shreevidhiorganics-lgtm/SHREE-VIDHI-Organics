"use client";

import React, { useEffect, useState } from "react";
import Script from "next/script";

export default function MarketingScripts() {
  const [hasConsent, setHasConsent] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem("shree_vidhi_cookie_consent");
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed.analytics) setHasConsent(true);
      } catch {}
    } else {
      // Default to true in non-strict modes or grant basic analytics
      setHasConsent(true);
    }
  }, []);

  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
  const googleAdsId = (process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || "AW-18609919591").trim();
  const primaryGoogleTagId = gaId || googleAdsId;
  const metaPixelId = (process.env.NEXT_PUBLIC_META_PIXEL_ID || "1015121504544632").trim();

  if (!hasConsent) return null;

  return (
    <>
      {/* Google Tag (GA4 + Google Ads) */}
      {primaryGoogleTagId && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${primaryGoogleTagId}`}
            strategy="afterInteractive"
          />
          <Script id="google-analytics" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              ${gaId ? `gtag('config', '${gaId}', { page_path: window.location.pathname });` : ""}
              ${googleAdsId ? `gtag('config', '${googleAdsId}');` : ""}
              ${googleAdsId ? `gtag('event', 'conversion', {'send_to': '${googleAdsId}/GZw1CK3b2MgdEOes86lF'});` : ""}
            `}
          </Script>
        </>
      )}

      {/* Meta Pixel */}
      {metaPixelId && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${metaPixelId}');
            fbq('track', 'PageView');
          `}
        </Script>
      )}
    </>
  );
}
