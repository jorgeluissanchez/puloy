"use client"

import { BotonSello } from "@/shared/components/boton-sello"
import { PantallaAviso } from "@/shared/components/pantalla-aviso"

export default function ErrorDePagina({ reset }: { error: Error; reset: () => void }) {
  return (
    <PantallaAviso
      personaje="torito"
      rotulo="Algo se enredó"
      titulo="No pudimos abrir esta pantalla"
      texto="Revisa tu conexión e inténtalo de nuevo. Si vuelve a pasar, avisa a la organización."
      acciones={<BotonSello onClick={reset}>Reintentar</BotonSello>}
    />
  )
}
