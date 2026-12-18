/**
 * Marcador de marca hasta tener los logos oficiales (ver `public/marca/README.md`).
 * No se recrean ni dibujan logos.
 */
export function MarcaCarnaval({ compacta = false }: { compacta?: boolean }) {
  return (
    <div className="grid gap-1">
      <span className={compacta ? "font-titulo text-h3" : "font-titulo text-h1"}>Carnaval de Barranquilla 2027</span>
      {compacta ? null : <CapsulaFecha texto="FEB. 5 Y 6 · NOCHE DE ORQUESTAS" />}
    </div>
  )
}

export function CapsulaFecha({ texto }: { texto: string }) {
  return <span className="bg-tradicion font-titulo w-fit rounded-full px-4 py-1 text-white">{texto}</span>
}
