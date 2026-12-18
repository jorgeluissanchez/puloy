---
paths: ["src/modules/**", "src/platform/**", "e2e/**", "supabase/**"]
---

# TDD

Orden por caso de uso (cada paso: test en ROJO → mínimo para VERDE → refactor):

1. **model/**: reglas puras (`*.test.ts`, proyecto `unit`). Ej.: `calcularPuntaje`, `crearEsquemaCalificacion`.
2. **api/mapper**: fila ↔ dominio (`mapper.test.ts`).
3. **Regla en SQL** → `supabase/tests/*.test.sql` (pgTAP) **y** su réplica en `mocks/<funcion>.ts` con el mismo test en TS.
4. **hooks/** o `api/queries` con MSW (`*.test.tsx`, jsdom, `iniciarSesionComo("atorres")` de `@/test/sesion`).
5. **ui/** con Testing Library: por rol y texto visible, nunca por clases.
6. **e2e/** del flujo principal (se corre en celular, tablet y escritorio).

Reglas:

- No se escribe implementación sin un test que la pida. `pnpm px new …` genera los tests en rojo a propósito.
- Un bug se arregla escribiendo primero el test que lo reproduce.
- No mockear supabase-js: se intercepta la red con MSW (mismo contrato que producción).
- `onUnhandledFrame: "error"`: una petición sin handler rompe el test.
