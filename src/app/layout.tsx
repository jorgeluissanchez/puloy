import type { Metadata, Viewport } from "next"
import { Proveedores } from "./_composicion/proveedores"
import { scriptSecuencia } from "./_composicion/secuencia"
import { clasesFuentes } from "./fuentes"
import "./globals.css"

export const metadata: Metadata = {
  title: { default: "Noche de Orquestas · Puloy", template: "%s · Noche de Orquestas" },
  applicationName: "Puloy",
  description: "Evaluación de agrupaciones del Carnaval de Barranquilla 2027.",
}

export const viewport: Viewport = {
  themeColor: "#FE0405",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={clasesFuentes} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: scriptSecuencia }} />
      </head>
      <body className="min-h-dvh antialiased">
        <Proveedores>{children}</Proveedores>
      </body>
    </html>
  )
}
