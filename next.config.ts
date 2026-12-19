import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  typedRoutes: true,
  images: { formats: ["image/avif", "image/webp"] },
  agentRules: false,
  experimental: { agentUpgrade: false },
  // Capas vectoriales del afiche: estáticas y versionadas por el script; caché larga.
  headers: async () => [
    {
      source: "/ilustraciones/:ruta*",
      headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
    },
  ],
  serverExternalPackages: ["@react-pdf/renderer"],
  // La fuente de los títulos se lee del disco al generar los PDF.
  outputFileTracingIncludes: { "/admin/eventos/[id]/reportes/[tipo]": ["./src/app/fuentes/alegria.ttf"] },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
}

export default nextConfig
