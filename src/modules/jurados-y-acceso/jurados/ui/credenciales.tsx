"use client"

import { Check, Copy } from "lucide-react"
import { useState } from "react"
import { Alert, AlertDescription } from "@/shared/ui/alert"
import { Button } from "@/shared/ui/button"
import type { Credenciales as DatosCredenciales } from "../model/jurado"

/** La contraseña no se guarda en ningún lado: se muestra solo esta vez. */
export function Credenciales({ credenciales, onListo }: { credenciales: DatosCredenciales; onListo: () => void }) {
  const [copiado, setCopiado] = useState(false)
  const texto = `Usuario: ${credenciales.usuario}\nContraseña: ${credenciales.contrasena}`
  return (
    <div className="grid gap-4">
      <dl className="bg-muted grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-2xl p-4">
        <dt className="text-muted-foreground">Usuario</dt>
        <dd className="font-mono text-lg font-semibold">{credenciales.usuario}</dd>
        <dt className="text-muted-foreground">Contraseña</dt>
        <dd className="font-mono text-lg font-semibold">{credenciales.contrasena}</dd>
      </dl>
      <Alert>
        <AlertDescription>
          Entrégale estos datos al jurado. La contraseña no se volverá a mostrar; si se pierde, genera una nueva.
        </AlertDescription>
      </Alert>
      <div className="flex flex-wrap justify-end gap-2">
        <Button
          variant="outline"
          onClick={async () => {
            await navigator.clipboard.writeText(texto)
            setCopiado(true)
          }}
        >
          {copiado ? <Check aria-hidden /> : <Copy aria-hidden />}
          {copiado ? "Copiado" : "Copiar todo"}
        </Button>
        <Button variant="outline" onClick={() => window.print()}>
          Imprimir
        </Button>
        <Button onClick={onListo}>Listo</Button>
      </div>
    </div>
  )
}
