import { Text, View } from "@react-pdf/renderer"
import { estilos } from "./pdf-estilos"

export function EncabezadoPdf({ titulo, fecha }: { titulo: string; fecha: string }) {
  return (
    <View>
      <Text style={estilos.marca}>CARNAVAL DE BARRANQUILLA 2027</Text>
      <Text style={estilos.titulo}>{titulo}</Text>
      <Text style={estilos.fecha}>{fecha}</Text>
    </View>
  )
}

export function PiePdf({ generado }: { generado: string }) {
  return (
    <View style={estilos.pie} fixed>
      <Text>Veredicto del jurado, inapelable. Generado: {generado}</Text>
      <Text render={({ pageNumber, totalPages }) => `Página ${pageNumber} de ${totalPages}`} />
    </View>
  )
}
