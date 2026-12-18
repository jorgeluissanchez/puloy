---
name: creando-modulo
description: >-
  Crear un módulo o un caso de uso nuevo de Puloy con TDD: scaffold con `pnpm px new`, tests en rojo,
  orden model → mapper → réplica SQL → hook con MSW → ui → página → e2e, y registro en index.ts y app/.
  Usar al empezar cualquier funcionalidad nueva.
---

# Crear un caso de uso (TDD)

1. **Nombre** en el lenguaje del reglamento/especificación (`docs/dominio/`), kebab-case en español.
2. `pnpm px new caso <modulo> <caso>` → genera `model/`, `api/` (dto, keys, mapper, queries) y `pages/` con tests en **ROJO**.
   Córrelos: `pnpm test:related src/modules/<modulo>/<caso>/model/<caso>.ts` y confirma que fallan.
3. **model/**: reemplaza el test genérico por las reglas reales (una `it` por regla de la especificación). Implementa lo mínimo.
4. **api/**: `dto.ts` con zod igual a lo que devuelve PostgREST; `mapper.test.ts` antes que `mapper.ts`.
5. ¿Hay regla que debe garantizar la base? Escríbela en una migración nueva + `supabase/tests/NN_*.test.sql` (pgTAP) y su réplica:
   `pnpm px new rpc <modulo> <caso> <funcion_sql>` → test en rojo → implementación con los mismos códigos de error.
   Registra el handler en `mocks/handlers.ts` y expórtalo desde el `index.ts` del módulo; añádelo en `src/app/_composicion/handlers.ts`.
6. **hooks/** con test (`*.test.tsx`) contra MSW, iniciando sesión con `iniciarSesionComo(...)`.
7. **ui/** presentacional: test con Testing Library (roles, textos, errores en español) + story.
8. **pages/** compone; exporta la página en el `index.ts` del módulo; crea la ruta fina en `src/app/**/page.tsx`.
9. **e2e** del flujo en `e2e/<flujo>.spec.ts`.
10. `pnpm px check` en verde. Si `pnpm limites` falla, corrige la dependencia.

Módulo nuevo: `pnpm px new modulo <modulo>` (index.ts, rutas.ts, raíz de keys).
