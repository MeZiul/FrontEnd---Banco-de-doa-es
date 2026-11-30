import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",

  // Better Auth no mesmo host do front: o cookie de sessão precisa nascer aqui.
  async rewrites() {
    const api = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
    return api ? [{ source: "/api/auth/:path*", destination: `${api}/api/auth/:path*` }] : [];
  },

  allowedDevOrigins: process.env.ALLOWED_DEV_ORIGINS?.split(",").map((origem) => origem.trim()).filter(Boolean),
};

export default nextConfig;
