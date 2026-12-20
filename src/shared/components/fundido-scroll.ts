/** Marca `data-oculto-arriba/abajo` en un contenedor con scroll para fundir solo el borde tras el que hay contenido. */
export function vigilarFundido(nodo: HTMLElement | null) {
  if (!nodo) return
  const medir = () => {
    nodo.toggleAttribute("data-oculto-arriba", nodo.scrollTop > 1)
    nodo.toggleAttribute("data-oculto-abajo", nodo.scrollTop + nodo.clientHeight < nodo.scrollHeight - 1)
  }
  medir()
  nodo.addEventListener("scroll", medir, { passive: true })
  const observador = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(medir)
  observador?.observe(nodo)
  for (const hijo of nodo.children) observador?.observe(hijo)
  return () => {
    nodo.removeEventListener("scroll", medir)
    observador?.disconnect()
  }
}
