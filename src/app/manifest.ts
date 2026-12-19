import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Noche de Orquestas · Puloy",
    short_name: "Puloy",
    description: "Evaluación de agrupaciones del Carnaval de Barranquilla 2027.",
    start_url: "/",
    display: "standalone",
    theme_color: "#FE0405",
    background_color: "#FFFFFF",
    icons: [
      { src: "/icono-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icono-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  }
}
