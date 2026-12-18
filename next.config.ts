import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  typedRoutes: true,
  agentRules: false,
  experimental: { agentUpgrade: false },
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
