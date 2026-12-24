import type { NextConfig } from "next";
import path from "node:path";

const config: NextConfig = {
  output: "standalone",
  outputFileTracingRoot: path.resolve(__dirname, "../.."),
  poweredByHeader: false,
  devIndicators: false,
  // Earlier flat sample paths now live under their country (GEO-01).
  async redirects() {
    return [
      ...[
        ["bali", "indonesia/bali"],
        ["rajasthan", "india/rajasthan"],
        ["dubai", "united-arab-emirates/dubai"],
        ["cappadocia", "turkiye/cappadocia"],
      ].map(([from, to]) => ({
        source: `/destinations/${from}`,
        destination: `/destinations/${to}`,
        permanent: true,
      })),
      { source: "/about.php", destination: "/about", permanent: true },
      { source: "/contact.php", destination: "/contact", permanent: true },
      {
        source: "/terms-conditions.php",
        destination: "/terms",
        permanent: true,
      },
      {
        source: "/destination.php",
        destination: "/destinations",
        permanent: true,
      },
      {
        source: "/package-details.php",
        destination: "/holidays",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "no-referrer" },
          {
            key: "Permissions-Policy",
            value: "geolocation=(),camera=(),microphone=()",
          },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
    ];
  },
};
export default config;
