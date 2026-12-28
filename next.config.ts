import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  env: {
    // Netlify sets this header itself, so visitors cannot fake it. See lib/rate-limit.ts.
    TRUSTED_IP_HEADER: process.env.TRUSTED_IP_HEADER ?? (process.env.NETLIFY ? "x-nf-client-connection-ip" : ""),
  },
}

export default nextConfig
