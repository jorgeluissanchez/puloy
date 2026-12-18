import { Document, Page, Text, View } from "@react-pdf/renderer"
import type { ReporteGanadores } from "../model/reporte"
import { EncabezadoPdf, PiePdf } from "./pdf-comun"
import { estilos } from "./pdf-estilos"

export function PdfGanadores({ reporte }: { reporte: ReporteGanadores }) {
  return (
    <Document title={`Ganadores · ${reporte.evento}`} author="Puloy" language="es">
      <Page size="A4" style={estilos.pagina}>
        <EncabezadoPdf titulo="Ganadores por categoría" fecha={reporte.fechas} />
        <View style={estilos.bloqueGris}>
          <Text>
            <Text style={estilos.etiqueta}>Evento: </Text>
            {reporte.evento} · {reporte.lugar}
          </Text>
        </View>
        <View style={estilos.tabla}>
          <View style={estilos.cabecera}>
            <Text style={[estilos.celda, { width: "35%" }]}>Categoría</Text>
            <Text style={[estilos.celda, { width: "45%" }]}>Agrupación</Text>
            <Text style={[estilos.numero, { width: "20%" }]}>Puntaje</Text>
          </View>
          {reporte.categorias.map((c) => (
            <View key={c.nombre} style={estilos.fila} wrap={false}>
              <Text style={[estilos.celda, { width: "35%" }]}>{c.nombre}</Text>
              <View style={{ width: "65%" }}>
                {c.ganadoras.length === 0 ? <Text style={estilos.celda}>Sin calificaciones</Text> : null}
                {c.ganadoras.map((g) => (
                  <View key={g.nombre} style={{ flexDirection: "row" }}>
                    <Text style={[estilos.celda, { width: "69%", fontFamily: "Helvetica-Bold" }]}>
                      {g.nombre} (GANADOR){c.empate ? " (EMPATE)" : ""}
                    </Text>
                    <Text style={[estilos.numero, { width: "31%" }]}>{g.puntaje}</Text>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </View>
        <PiePdf generado={reporte.generado} />
      </Page>
    </Document>
  )
}
