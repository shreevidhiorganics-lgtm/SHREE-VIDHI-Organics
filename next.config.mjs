/** @type {import('next').NextConfig} */
const nextConfig = {
  optimizeFonts: false,
  poweredByHeader: false, // OWASP: Remove X-Powered-By header
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.shopify.com',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
    ],
  },
  async redirects() {
    return [
      {
        source: '/shop',
        has: [
          {
            type: 'query',
            key: 'category',
            value: '(?<cat>[a-z0-9-]+)',
          },
        ],
        destination: '/shop/:cat',
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: '/products/:path*',
        destination: '/pictures/products/:path*',
      },
      {
        source: '/favicon.ico',
        destination: '/pictures/brand/shreevidhi_icon.png',
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          // OWASP A05: Security Misconfiguration - Standard Hardening Headers
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline' https://checkout.razorpay.com https://www.googletagmanager.com https://www.googleadservices.com https://googleads.g.doubleclick.net https://connect.facebook.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: blob: https://cdn.shopify.com https://images.unsplash.com https://res.cloudinary.com https://www.facebook.com https://www.google-analytics.com https://www.google.com https://www.google.co.in https://googleads.g.doubleclick.net https://ad.doubleclick.net; font-src 'self' data: https://fonts.gstatic.com; connect-src 'self' https://api.razorpay.com https://lumberjack.razorpay.com https://www.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://www.googleadservices.com https://googleads.g.doubleclick.net https://ad.doubleclick.net https://www.google.com https://www.google.co.in https://connect.facebook.net https://www.facebook.com; frame-src 'self' https://api.razorpay.com https://checkout.razorpay.com https://www.googletagmanager.com https://www.facebook.com; frame-ancestors 'none';",
          },
        ],
      },
    ];
  },
  experimental: {
    serverComponentsExternalPackages: ['mysql2'],
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        net: false,
        tls: false,
        fs: false,
        child_process: false,
        "node:diagnostics_channel": false,
      };
    }
    return config;
  },
};

export default nextConfig;
