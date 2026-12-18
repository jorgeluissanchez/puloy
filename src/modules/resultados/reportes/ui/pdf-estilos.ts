import { StyleSheet } from "@react-pdf/renderer"
import { paleta } from "@/shared/marca/paleta"

/** Familia registrada en `registrar-fuentes.ts`; el cuerpo usa Helvetica (incluida en todo lector de PDF). */
export const FAMILIA_TITULO = "Alegria"

export const estilos = StyleSheet.create({
  pagina: { padding: 36, fontFamily: "Helvetica", fontSize: 10, color: paleta.institucional },
  marca: { fontSize: 9, letterSpacing: 1.5, color: paleta.tradicion, fontFamily: "Helvetica-Bold" },
  titulo: { fontFamily: FAMILIA_TITULO, fontSize: 28, marginTop: 6, lineHeight: 1.1 },
  fecha: { fontSize: 10, marginTop: 2, marginBottom: 12 },
  bloqueGris: { backgroundColor: "#ECEEF1", borderRadius: 6, padding: 10, marginBottom: 12, gap: 3 },
  etiqueta: { fontFamily: "Helvetica-Bold" },
  tabla: { borderWidth: 1, borderColor: "#C9CED6", borderRadius: 4 },
  cabecera: { flexDirection: "row", backgroundColor: paleta.rio, fontFamily: "Helvetica-Bold" },
  fila: { flexDirection: "row", borderTopWidth: 1, borderTopColor: "#C9CED6" },
  filaGanadora: { backgroundColor: "#FFF6CC", fontFamily: "Helvetica-Bold" },
  celda: { padding: 5 },
  numero: { padding: 5, textAlign: "right" },
  subtitulo: { fontFamily: "Helvetica-Bold", fontSize: 11, marginTop: 14, marginBottom: 6 },
  nota: { fontSize: 8, marginTop: 8, color: "#4A5868" },
  pie: {
    position: "absolute",
    bottom: 20,
    left: 36,
    right: 36,
    fontSize: 8,
    color: "#4A5868",
    flexDirection: "row",
    justifyContent: "space-between",
  },
})
