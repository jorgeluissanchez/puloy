import path from "node:path"
import { Font, renderToBuffer } from "@react-pdf/renderer"
import { armarReporteGanadores, armarReporteResultados, type EntradaReporte, type TipoReporte } from "../model/reporte"
import { PdfGanadores } from "../ui/pdf-ganadores"
import { PdfResultados } from "../ui/pdf-resultados"
import { FAMILIA_TITULO } from "../ui/pdf-estilos"

let fuentesRegistradas = false

function registrarFuentes() {
  if (fuentesRegistradas) return
  Font.register({ family: FAMILIA_TITULO, src: path.join(process.cwd(), "src/app/fuentes/alegria.ttf") })
  Font.registerHyphenationCallback((palabra) => [palabra])
  fuentesRegistradas = true
}

export async function generarPdf(tipo: TipoReporte, entrada: EntradaReporte) {
  registrarFuentes()
  const documento =
    tipo === "resultados" ? (
      <PdfResultados reporte={armarReporteResultados(entrada)} />
    ) : (
      <PdfGanadores reporte={armarReporteGanadores(entrada)} />
    )
  return renderToBuffer(documento)
}
