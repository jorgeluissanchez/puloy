"use client"

import { useState } from "react"
import { tipoDeError } from "@/platform/supabase"
import { BotonSello } from "@/shared/components/boton-sello"
import { useFormulario } from "@/shared/forms"
import { credencialesSchema, ERROR_CREDENCIALES, ERROR_SIN_CONEXION, type Credenciales } from "../model/credenciales"

export function FormLogin({ onEntrar }: { onEntrar: (credenciales: Credenciales) => Promise<unknown> }) {
  const [error, setError] = useState<string | null>(null)
  // Tras entrar bien, «Entrando…» sigue hasta que la página nueva desmonta este formulario.
  const [saliendo, setSaliendo] = useState(false)
  const formulario = useFormulario({
    defaultValues: { usuario: "", contrasena: "" },
    validators: { onSubmit: credencialesSchema },
    onSubmit: async ({ value }) => {
      setError(null)
      try {
        await onEntrar(credencialesSchema.parse(value))
        setSaliendo(true)
      } catch (causa) {
        setError(tipoDeError(causa) === "red" ? ERROR_SIN_CONEXION : ERROR_CREDENCIALES)
      }
    },
  })

  return (
    <form
      noValidate
      className="grid gap-5"
      onSubmit={(evento) => {
        evento.preventDefault()
        void formulario.handleSubmit()
      }}
    >
      <formulario.AppField name="usuario">
        {(campo) => <campo.CampoRotulado etiqueta="Usuario" placeholder="Ej.: atorres" autoComplete="username" />}
      </formulario.AppField>
      <formulario.AppField name="contrasena">
        {(campo) => (
          <campo.CampoRotulado
            etiqueta="Contraseña"
            color="azul"
            tipo="password"
            placeholder="La de tu hoja de acceso"
            autoComplete="current-password"
          />
        )}
      </formulario.AppField>
      {error ? (
        <p role="alert" className="font-titulo text-tradicion -mt-2 text-sm tracking-wide">
          {error}
        </p>
      ) : null}
      <formulario.Subscribe selector={(estado) => estado.isSubmitting}>
        {(enviando) => (
          <BotonSello
            type="submit"
            cargando={enviando || saliendo}
            textoCargando="Entrando…"
            className="w-full sm:w-full"
          >
            Entrar
          </BotonSello>
        )}
      </formulario.Subscribe>
    </form>
  )
}
