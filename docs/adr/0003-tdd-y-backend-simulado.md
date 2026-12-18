# 0003 · TDD y backend simulado con MSW

**Contexto.** Sin Docker en todos los equipos, no siempre hay Supabase local. Antes, los mocks vivían lejos de lo que imitaban, quedaban desactualizados y los hooks ramificaban por «modo mock».

**Decisión.** Un único simulador (`platform/backend-simulado`) emula Auth y PostgREST con RLS y restricciones; cada RPC tiene su réplica en el `mocks/` de su caso, con tests espejo del pgTAP. Los mismos handlers sirven a Vitest (`msw/node`), al modo demo (Route Handler `/demo-supabase/*` con `getResponse`) y a Playwright. El cliente siempre es supabase-js: solo cambia la URL. TDD obligatorio en el orden model → mapper → réplica → hook → ui → e2e.

**Consecuencias.** `pnpm dev` funciona sin backend con las mismas reglas y errores. Cada regla existe dos veces (SQL y TS): se mantienen juntas y con los mismos casos de prueba.

**Evita** mocks desincronizados del contrato y hooks con ramas por entorno.
