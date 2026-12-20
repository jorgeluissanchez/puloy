import { MarcoTinta } from "@/shared/components/marco-tinta"
import { cn } from "@/shared/lib/utils"
import type { Calificacion } from "../model/ficha"
import type { Criterio } from "../model/puntaje"
import { FilaRevision } from "./fila-revision"

const ROJO = "#E10600"
const formatoMomento = new Intl.DateTimeFormat("es-CO", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
})

/** La calificación enviada con el mismo carnaval de la revisión: sello del total y una placa por nota. */
export function DetalleCalificacion({
  criterios,
  calificacion,
}: {
  criterios: readonly Criterio[]
  calificacion: Calificacion
}) {
  const anulada = calificacion.anulada
  return (
    <section aria-label={anulada ? "Calificación anulada" : "Tu calificación"}>
      <MarcoTinta
        semilla={`calificacion-${calificacion.id}`}
        amplitud={0.3}
        altoEstimado={480}
        color={anulada ? ROJO : "#0D2436"}
        className="grid gap-5"
      >
        <div className="grid content-start justify-items-start gap-4">
          <span
            className={cn(
              "font-titulo inline-flex -rotate-2 items-center gap-2 rounded-lg border-[2.5px] px-3 py-1 text-base shadow-[2px_2px_0_#0D2436]",
              anulada ? "border-[#E10600] bg-white text-[#E10600]" : "border-[#0D2436] bg-[#01A934] text-[#0D2436]",
            )}
          >
            <span>{anulada ? "Anulada" : "Enviada"}</span>
            <span aria-hidden>·</span>
            <span>{formatoMomento.format(calificacion.enviadaEn)}</span>
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <span
              className={cn(
                "font-titulo grid size-28 -rotate-6 place-items-center rounded-full border-[3px] text-center text-3xl leading-none tabular-nums shadow-[4px_4px_0_#0D2436]",
                anulada ? "border-[#E10600] bg-white text-[#E10600] line-through" : "border-[#0D2436] bg-[#FFC603]",
              )}
            >
              {calificacion.total.toFixed(2)}
            </span>
            <span className="text-institucional text-lg font-semibold">puntaje sobre 100</span>
          </div>
        </div>

        <div className="grid content-start gap-3">
          <ul className="grid gap-2">
            {criterios.map((criterio) => (
              <FilaRevision
                key={criterio.id}
                criterio={criterio}
                nota={calificacion.notas[criterio.id]}
                tachada={anulada}
              />
            ))}
          </ul>
          {calificacion.penalizada ? (
            <p className="text-institucional text-base">
              <strong className="text-tradicion">Penalizada.</strong> {calificacion.motivoPenalizacion}
            </p>
          ) : null}
          {anulada ? (
            <p className="rounded-xl border-[2.5px] border-[#E10600] bg-white p-3 text-base text-[#0D2436]">
              <strong className="text-[#E10600]">Anulada por la administración.</strong> Motivo:{" "}
              {calificacion.motivoAnulacion}
            </p>
          ) : null}
        </div>
      </MarcoTinta>
    </section>
  )
}
