import type { Metadata, Viewport } from "next"
import { Proveedores } from "./_composicion/proveedores"
import { clasesFuentes } from "./fuentes"
import "./globals.css"

export const metadata: Metadata = {
  title: { default: "Puloy · Noche de Orquestas 2027", template: "%s · Puloy" },
  description: "Evaluación de agrupaciones del Carnaval de Barranquilla 2027.",
}

export const viewport: Viewport = { themeColor: "#102335", width: "device-width", initialScale: 1 }

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={clasesFuentes}>
      <body className="min-h-dvh antialiased">
        <Proveedores>{children}</Proveedores>
      </body>
    </html>
  )
}
