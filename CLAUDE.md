# CLAUDE.md

Puloy: evaluación de agrupaciones del **Carnaval de Barranquilla 2027 · Noche de Orquestas** (5 y 6 de febrero).
Jurados califican desde el celular; la administración configura y publica resultados. Todo en **español**.

Lenguaje ubicuo: `docs/dominio/reglamento-noche-de-orquestas-2027.md` y `docs/dominio/especificacion.md`.
Next.js 16 cambió APIs (proxy en vez de middleware, Cache Components, `PageProps`): antes de usar una API de Next,
lee su guía en `node_modules/next/dist/docs/`.

## Comandos

```bash
pnpm dev            # Next + backend simulado (NEXT_PUBLIC_DEMO=true en .env.development). Cuentas: README
pnpm px check       # typecheck + lint + límites + tamaño + formato + tests (lo mismo que CI, resumido)
pnpm test           # Vitest: proyecto unit (node, *.test.ts) y componentes (jsdom, *.test.tsx)
pnpm test:related <ficheros>
pnpm test:e2e       # Playwright en celular, tablet y escritorio contra el simulador (build + start :3100)
pnpm storybook | pnpm build-storybook | pnpm test:storybook
pnpm px new caso <modulo> <caso>      # esqueleto con tests en ROJO (TDD)
pnpm px new rpc <modulo> <caso> <fn>  # réplica de una función SQL en el simulador + test en ROJO
```

## Arquitectura (ADR 0002) — la hace cumplir `pnpm limites` en CI

```
src/app/        rutas de Next (finas: solo importan el index.ts de un módulo) y _composicion/ (proveedores, marco, handlers)
src/modules/<módulo>/<caso-de-uso>/{model,api,ui,hooks,pages,mocks}   ← lo que grita el negocio
src/platform/   api (BFF: enrutador de /api + cliente fetch), supabase (clientes de servidor, tipos, errores), archivos (Storage),
                sesion (acceso por rol), backend-simulado (Auth + PostgREST + Storage en MSW)
src/shared/     ui (shadcn, intocable), components, forms (el único patrón), lib, marca, config
```

Módulos: `eventos-y-agrupaciones`, `jurados-y-acceso`, `evaluacion`, `resultados`.

- Entre módulos y desde `app/`: **solo por `index.ts`** (o `servidor.ts`, la entrada `server-only` para Route Handlers, p. ej. los PDF de `resultados`). `model/` es puro. `ui/` no llama a `api/queries|mutations`.
- Los DTO (`api/dto.ts`, filas UPPER/snake de PostgREST) no salen de `api/` ni `mocks/`. Mapper con test.
- Query keys **solo** desde `api/keys.ts` del caso; invalidar por la raíz del módulo (`RAIZ_…`).
- **El navegador nunca habla con Supabase**: los hooks llaman a `/api/...` con `api` de `@/platform/api`; los endpoints viven
  en `<caso>/api/servidor.ts` (exportados por el `servidor.ts` del módulo) y usan el cliente con la sesión del usuario (RLS).
  Mapa de endpoints y decisiones: `docs/arquitectura-api.md`.
- La clave secreta solo en el servidor (`platform/supabase/servicio.ts`, `server-only`), solo para cuentas de Auth.
- Ficheros ≤ 300 líneas (`pnpm tamano`). Una página compone; no calcula.

## TDD obligatorio (regla `.claude/rules/tdd.md`)

Por caso de uso: **model (test primero) → mapper → réplica SQL en mocks (+ test igual al pgTAP) → hook con MSW →
ui con Testing Library → e2e del flujo**. Un test que no viste fallar no cuenta.

## Backend

Supabase: `supabase/migrations/20261215170000_initial_schema.sql` (tablas, RLS, triggers, RPC), `supabase/tests/*.sql` (pgTAP),
`supabase/seed.sql`. Las reglas de negocio viven en SQL; el simulador (`platform/backend-simulado` + `modules/*/mocks`)
las replica con **los mismos códigos de error**. Cambio de regla = migración + pgTAP + réplica + test, juntos.

## No tocar

- `src/shared/ui/**` (solo con `pnpm dlx shadcn@latest add …`). Colores y tipografía: `.claude/rules/ui-marca.md`.
- `public/mockServiceWorker.js`, `next-env.d.ts`, logos oficiales (no se dibujan; ver `public/marca/README.md`).
- Sin commits ni push salvo pedido. Commits `type(scope): descripción`, sin coautoría.
