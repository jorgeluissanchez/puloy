import { EnlaceSello } from "@/shared/components/boton-sello"
import { PantallaAviso } from "@/shared/components/pantalla-aviso"

export default function NoEncontrada() {
  return (
    <PantallaAviso
      personaje="perro"
      rotulo="Error 404"
      titulo="Esta página se salió del desfile"
      texto="La dirección no existe o cambió. Vuelve al inicio para seguir con la noche."
      acciones={<EnlaceSello href="/">Volver al inicio</EnlaceSello>}
    />
  )
}
