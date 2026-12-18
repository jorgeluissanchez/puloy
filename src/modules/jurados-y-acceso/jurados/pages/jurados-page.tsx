"use client"

import { KeyRound, Plus } from "lucide-react"
import { useState } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { supabaseNavegador } from "@/platform/supabase"
import { Confirmar } from "@/shared/components/confirmar"
import { DialogoFormulario } from "@/shared/components/dialogo-formulario"
import { EncabezadoPagina } from "@/shared/components/encabezado-pagina"
import { Cargando, ErrorDeCarga } from "@/shared/components/estado-carga"
import { Button } from "@/shared/ui/button"
import { RAIZ_JURADOS } from "../../shared/api/keys"
import { crearJurado, nuevaContrasena } from "../api/acciones"
import { juradosQuery } from "../api/jurados"
import type { Credenciales as DatosCredenciales, Jurado } from "../model/jurado"
import { Credenciales } from "../ui/credenciales"
import { FormJurado } from "../ui/form-jurado"
import { TablaJurados } from "../ui/tabla-jurados"

export function JuradosPage() {
  const queryClient = useQueryClient()
  const jurados = useQuery(juradosQuery(supabaseNavegador()))
  const [creando, setCreando] = useState(false)
  const [porRestablecer, setPorRestablecer] = useState<Jurado | null>(null)
  const [credenciales, setCredenciales] = useState<DatosCredenciales | null>(null)

  return (
    <div className="grid gap-6">
      <EncabezadoPagina
        titulo="Jurados"
        descripcion="Cuentas de los jurados. No hay registro abierto: solo el administrador crea cuentas."
        acciones={
          <Button onClick={() => setCreando(true)}>
            <Plus aria-hidden />
            Crear jurado
          </Button>
        }
      />
      {jurados.isPending ? <Cargando /> : null}
      {jurados.isError ? <ErrorDeCarga /> : null}
      {jurados.data ? (
        <TablaJurados
          jurados={jurados.data}
          vacio="Aún no hay jurados. Crea la primera cuenta."
          renderAcciones={(j) => (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPorRestablecer(j)}
              aria-label={`Nueva contraseña para ${j.nombre}`}
            >
              <KeyRound aria-hidden />
              Nueva contraseña
            </Button>
          )}
        />
      ) : null}
      <DialogoFormulario abierto={creando} onCerrar={() => setCreando(false)} titulo="Nuevo jurado">
        <FormJurado
          onGuardar={async (valores) => {
            const r = await crearJurado(valores)
            if (!r.ok) return r.error
            await queryClient.invalidateQueries({ queryKey: RAIZ_JURADOS })
            setCreando(false)
            setCredenciales(r.credenciales)
            return null
          }}
        />
      </DialogoFormulario>
      <Confirmar
        abierto={porRestablecer !== null}
        titulo={`¿Generar una contraseña nueva para ${porRestablecer?.nombre ?? ""}?`}
        descripcion="La contraseña actual dejará de funcionar."
        confirmar="Generar contraseña"
        onCancelar={() => setPorRestablecer(null)}
        onConfirmar={async () => {
          if (!porRestablecer) return
          const r = await nuevaContrasena(porRestablecer.id)
          setPorRestablecer(null)
          if (r.ok) setCredenciales(r.credenciales)
          else toast.error(r.error)
        }}
      />
      <DialogoFormulario
        abierto={credenciales !== null}
        onCerrar={() => setCredenciales(null)}
        titulo="Datos de acceso"
        descripcion="Cópialos ahora: la contraseña solo se muestra esta vez."
      >
        {credenciales ? <Credenciales credenciales={credenciales} onListo={() => setCredenciales(null)} /> : null}
      </DialogoFormulario>
    </div>
  )
}
