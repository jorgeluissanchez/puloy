---
paths: ["src/platform/backend-simulado/**", "src/modules/**/mocks/**", "src/app/_composicion/**", "src/test/**"]
---

# Mocks y backend simulado

- `platform/backend-simulado`: emula **Auth** (token, user, admin/users) y **PostgREST** (select con embebidos, filtros, orden, insert/upsert/update/delete) sobre un estado en memoria (`semilla.ts`, tipado contra `database.types.ts`).
- RLS, constraints y triggers se replican en `rls.ts` y `restricciones.ts` con los **mismos códigos** que la migración.
- Cada RPC tiene su réplica en `modules/<m>/<caso>/mocks/<funcion>.ts` con su test, espejo del pgTAP.
- Los mismos handlers sirven a: Vitest (`msw/node`, `src/test/servidor.ts`), el modo demo (ruta `/demo-supabase/[...ruta]` con `getResponse`) y los e2e.
- Datos ficticios siempre. Cuentas de demo en el README.
- Nunca ramifiques un hook por `env.demo`: el cliente siempre es supabase-js; solo cambia la URL.
