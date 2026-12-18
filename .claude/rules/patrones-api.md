---
paths: ["src/modules/**/api/**", "src/platform/supabase/**"]
---

# Patrones de datos (Supabase + TanStack Query)

- Cliente: `supabaseNavegador()` en hooks/queries de cliente; `supabaseServidor()` en Server Components/Actions; `supabaseServicio()` **solo** en Server Actions de administración.
- Lecturas: `queryOptions` en `api/queries.ts`, keys desde `api/keys.ts` (`[...RAIZ_MODULO, caso, …]`).
- Toda respuesta se valida con zod (`api/dto.ts`) y pasa por el mapper. Embebidos con alias: `category:categories(name)`.
- Escrituras de negocio con reglas → **RPC** (`submit_score`, `annul_score`); configuración simple → `from(tabla).insert/update/delete` (RLS solo admin).
- Errores: `mensajeDeError(error)` de `@/platform/supabase` traduce los códigos (`already_scored`…) y los de Postgres (23505, 23503). Código nuevo → añádelo al mapa con su test.
- Invalidar por prefijo real: la raíz del módulo o la key del caso.
- Fechas `date` (YYYY-MM-DD) con `formatearFecha`/`formatearNoche` (UTC). Números con `tabular-nums`.
