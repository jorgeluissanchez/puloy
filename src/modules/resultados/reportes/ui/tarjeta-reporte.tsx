import { FileDown } from "lucide-react"
import { Button } from "@/shared/ui/button"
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
        <Button
          render={
            <a href={href} target="_blank" rel="noopener" aria-label={`Descargar ${titulo.toLowerCase()} (PDF)`} />
          }
        >
          <FileDown aria-hidden />
          Descargar {titulo.toLowerCase()} (PDF)
        </Button>
      </CardContent>
    </Card>
  )
}
