import { describe, expect, it } from "vitest"
import { crearSemilla } from "@/platform/backend-simulado"
import { getReportData } from "../mocks/get-report-data"
import { aEntradaReporte } from "../api/mapper"
import { generarPdf } from "./generar-pdf"

const entrada = () => {
  const d = crearSemilla()
  const admin = d.profiles.find((p) => p.role === "admin")
  if (!admin) throw new Error("admin")
  return aEntradaReporte(getReportData(d, { tipo: "perfil", perfil: admin }, { p_event_id: "e-2027" }))
}

describe("generarPdf", () => {
  it.each(["resultados", "ganadores"] as const)(
    "genera un PDF válido de %s",
    async (tipo) => {
      const pdf = await generarPdf(tipo, entrada())
      expect(pdf.subarray(0, 5).toString()).toBe("%PDF-")
      expect(pdf.length).toBeGreaterThan(2000)
    },
    30_000,
  )
})
