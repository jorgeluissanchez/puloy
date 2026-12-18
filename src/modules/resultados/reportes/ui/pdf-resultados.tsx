import { Document, Page, Text, View } from "@react-pdf/renderer"
import type { CategoriaResultado, ReporteResultados } from "../model/reporte"
import { EncabezadoPdf, PiePdf } from "./pdf-comun"
import { estilos } from "./pdf-estilos"

const ANCHO_NOMBRE = "46%"
const ANCHO_PUNTAJE = "12%"

function TablaCategoria({ reporte, categoria }: { reporte: ReporteResultados; categoria: CategoriaResultado }) {
  const anchoCriterio = `${42 / (reporte.criterios.length + 1)}%`
  return (
    <View style={estilos.tabla}>
      <View style={estilos.cabecera} fixed>
        <Text style={[estilos.celda, { width: ANCHO_NOMBRE }]}>Agrupación</Text>
        {reporte.criterios.map((c) => (
          <Text key={c.nombre} style={[estilos.numero, { width: anchoCriterio, fontSize: 7 }]}>
            {c.nombre} ({c.peso} %)
          </Text>
        ))}
        <Text style={[estilos.numero, { width: anchoCriterio, fontSize: 7 }]}>Penalizaciones</Text>
        <Text style={[estilos.numero, { width: ANCHO_PUNTAJE }]}>Puntaje</Text>
      </View>
      {categoria.filas.length === 0 ? (
        <View style={estilos.fila}>
          <Text style={estilos.celda}>Sin agrupaciones en competencia.</Text>
        </View>
      ) : null}
      {categoria.filas.map((f) => (
        <View key={f.nombre} style={f.ganador ? [estilos.fila, estilos.filaGanadora] : estilos.fila} wrap={false}>
          <Text style={[estilos.celda, { width: ANCHO_NOMBRE }]}>
            {f.nombre}
            {f.ganador ? " (GANADOR)" : ""}
            {f.empate ? " (EMPATE)" : ""}
          </Text>
          {f.promedios.map((p, i) => (
            <Text key={reporte.criterios[i]?.nombre ?? i} style={[estilos.numero, { width: anchoCriterio }]}>
              {p}
            </Text>
          ))}
          <Text style={[estilos.numero, { width: anchoCriterio }]}>{f.penalizaciones}</Text>
          <Text style={[estilos.numero, { width: ANCHO_PUNTAJE }]}>{f.puntaje}</Text>
        </View>
      ))}
    </View>
  )
}

/** Formato del cliente (2025): título, fecha, bloque gris Evento/Categoría y tabla Agrupación | Puntaje con cabecera azul. */
export function PdfResultados({ reporte }: { reporte: ReporteResultados }) {
  return (
    <Document title={`Resultados de la Votación · ${reporte.evento}`} author="Puloy" language="es">
      {reporte.categorias.map((categoria) => (
        <Page key={categoria.nombre} size="A4" orientation="landscape" style={estilos.pagina}>
          <EncabezadoPdf titulo="Resultados de la Votación" fecha={reporte.fechas} />
          <View style={estilos.bloqueGris}>
            <Text>
              <Text style={estilos.etiqueta}>Evento: </Text>
              {reporte.evento} · {reporte.lugar}
            </Text>
            <Text>
              <Text style={estilos.etiqueta}>Categoría: </Text>
              {categoria.nombre}
            </Text>
          </View>
          <TablaCategoria reporte={reporte} categoria={categoria} />
          <Text style={estilos.nota}>
            Puntaje: promedio de las calificaciones vigentes del jurado (0 a 100, dos decimales). Columnas por criterio:
            promedio de las notas (0 a 9). Agrupaciones empatadas comparten puesto.
          </Text>
          {categoria.descalificadas.length > 0 ? (
            <View>
              <Text style={estilos.subtitulo}>Descalificadas</Text>
              {categoria.descalificadas.map((d) => (
                <Text key={d.nombre}>
                  <Text style={estilos.etiqueta}>{d.nombre}: </Text>
                  {d.motivo}
                </Text>
              ))}
            </View>
          ) : null}
          <PiePdf generado={reporte.generado} />
        </Page>
      ))}
    </Document>
  )
}
