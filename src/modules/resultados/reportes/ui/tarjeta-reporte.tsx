import { FileDown } from "lucide-react"
import { EnlaceContorno } from "@/shared/components/boton-contorno"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card"

export function TarjetaReporte({ titulo, descripcion, href }: { titulo: string; descripcion: string; href: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl font-semibold">{titulo}</CardTitle>
        <CardDescription>{descripcion}</CardDescription>
      </CardHeader>
      <CardContent>
        {/* Enlace normal: el PDF lo genera un Route Handler, no una página. */}
        <EnlaceContorno
          externo
          href={href}
          aria-label={`Descargar ${titulo.toLowerCase()} (PDF)`}
          icono={<FileDown aria-hidden className="size-5" />}
        >
          Descargar {titulo.toLowerCase()} (PDF)
        </EnlaceContorno>
      </CardContent>
    </Card>
  )
}
