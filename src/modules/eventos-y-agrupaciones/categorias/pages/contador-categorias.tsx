"use client"

import { useQuery } from "@tanstack/react-query"

import { Contador } from "@/shared/components/contador"
import { categoriasQuery } from "../api/categorias"

export function ContadorCategorias({ eventoId }: { eventoId: string }) {
  return <Contador valor={useQuery(categoriasQuery(eventoId)).data?.length} />
}
