import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",

  allowedDevOrigins: process.env.ALLOWED_DEV_ORIGINS?.split(",").map((origem) => origem.trim()).filter(Boolean),

  // Endereço antigo da lista de doações; mantém links salvos funcionando.
  async redirects() {
    return [{ source: "/itens-doacao", destination: "/busca", permanent: true }];
  },
};

export default nextConfig;
