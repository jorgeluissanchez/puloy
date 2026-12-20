"use client"

import { BotonContorno } from "@/shared/components/boton-contorno"
import { BotonSello } from "@/shared/components/boton-sello"
import { CLASE_BOTON_PIE, PieModal } from "@/shared/components/pie-modal"
import { Check, Copy } from "lucide-react"
import { useState } from "react"
import { Alert, AlertDescription } from "@/shared/ui/alert"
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
      <BotonContorno
        className="justify-self-start"
        icono={copiado ? <Check aria-hidden className="size-5" /> : <Copy aria-hidden className="size-5" />}
        onClick={async () => {
          await navigator.clipboard.writeText(texto)
          setCopiado(true)
        }}
      >
        {copiado ? "Copiado" : "Copiar todo"}
      </BotonContorno>
      <PieModal
        secundario={
          <BotonContorno onClick={() => window.print()} className={CLASE_BOTON_PIE}>
            Imprimir
          </BotonContorno>
        }
        principal={
          <BotonSello onClick={onListo} className={CLASE_BOTON_PIE}>
            Listo
          </BotonSello>
        }
      />
    </div>
  )
}
