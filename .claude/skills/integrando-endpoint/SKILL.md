---
name: integrando-endpoint
description: >-
  Conectar un caso de uso con una tabla o función de Supabase: tipos en database.types, dto zod, mapper, query keys,
  RLS, códigos de error y réplica en el backend simulado. Usar al leer o escribir datos nuevos.
---

1. ¿Existe en `supabase/migrations`? Si no, migración nueva (no edites una ya aplicada en producción) + pgTAP.
2. Actualiza `src/platform/supabase/database.types.ts` (con Supabase local: `pnpm exec supabase gen types typescript --local`).
3. Tabla nueva → añádela a la semilla (`platform/backend-simulado/semilla.ts`), a `rls.ts`, a `restricciones.ts` y, si hay embebidos, a `relaciones.ts`.
4. `api/dto.ts` (zod de la fila **tal como llega**, con los embebidos y alias del `select`), `api/mapper.ts` + test.
5. `api/keys.ts` y `api/queries.ts`/`mutations.ts`. Invalida por la raíz del módulo.
6. Errores: si la base lanza un código nuevo, añádelo a `platform/supabase/errores.ts` con su mensaje en español y test.
7. Test del hook/query con MSW iniciando sesión con el rol que corresponde (verifica también lo que RLS **no** deja ver).
