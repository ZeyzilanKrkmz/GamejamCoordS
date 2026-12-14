import type { NextConfig } from "next";

const apiUrl = process.env.API_URL;

const config: NextConfig = {
  transpilePackages: ["@baun/ui-tokens"],
  // Transkript (en fazla 5 MB) sunucu eyleminden geçer; varsayılan sınır 1 MB.
  experimental: { serverActions: { bodySizeLimit: "6mb" } },
  // Tarayıcı yalnız ana origin ile konuşur (CORS yok); /api/v1 sunucuda API'ye aktarılır.
  async rewrites() {
    return apiUrl ? [{ source: "/api/v1/:path*", destination: `${apiUrl}/api/v1/:path*` }] : [];
  },
};

export default config;
