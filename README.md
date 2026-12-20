# Puloy · Noche de Orquestas 2027

Plataforma de evaluación de agrupaciones del **Carnaval de Barranquilla 2027** (Noche de Orquestas, 5 y 6 de febrero).
Los jurados califican desde el celular; la administración configura el evento, controla la calificación, anula, descalifica, publica el ranking y descarga los reportes en PDF.

## Empezar

```bash
pnpm install
pnpm dev          # http://localhost:3000 — modo demo con backend simulado (no necesita Supabase)
```

### Cuentas de demostración (solo válidas en el modo demo y en `supabase/seed.sql`)

| Rol            | Usuario                                              | Contraseña    |
| -------------- | ---------------------------------------------------- | ------------- |
| Administración | `admin`                                              | `Admin2027!`  |
| Jurado         | `atorres`, `cmendoza`, `dospina`, `evargas`, `frios` | `Jurado2027!` |

Los datos (evento, 5 categorías, 20 agrupaciones en las dos noches, 5 jurados, algunas calificaciones) son **ficticios**. El estado vive en memoria mientras corre el servidor; reiniciarlo vuelve a la semilla.

## Con Supabase real

1. Copia `.env.example` a `.env.local` y pon `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` y `SUPABASE_SECRET_KEY` (todas solo de servidor; se aceptan los nombres anteriores `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` y `SUPABASE_SERVICE_ROLE_KEY`), con `NEXT_PUBLIC_DEMO=false`. El navegador solo llama a `/api` (ver `docs/arquitectura-api.md`).
2. Aplica `supabase/migrations/` (`pnpm exec supabase db push`, o `supabase start` + `supabase db reset` en local con Docker).
3. Pruebas de la base: `pnpm exec supabase test db` (pgTAP).

## Calidad

```bash
pnpm px check        # tipos, lint, límites de arquitectura, tamaño de ficheros, formato y tests
pnpm test:e2e        # Playwright en Chrome: celular, tablet y escritorio
pnpm storybook       # design system, marca y componentes
```

## Arquitectura

Módulos que gritan el negocio (`src/modules/{eventos-y-agrupaciones,jurados-y-acceso,evaluacion,resultados}`), cada uno con casos de uso `{model,api,ui,hooks,pages,mocks}` y un `index.ts` público; `src/platform` (Supabase, sesión, backend simulado) y `src/shared` (design system, formularios, utilidades). Decisiones en [`docs/adr`](docs/adr/README.md); dominio en [`docs/dominio`](docs/dominio). Guía para agentes: [`CLAUDE.md`](CLAUDE.md) y `.claude/`.

## Stack

Next.js 16 · React 19 (React Compiler) · TypeScript 7 estricto · Supabase (Postgres, Auth, RLS, RPC) · TanStack Query y Form · zod 4 · Tailwind v4 + shadcn (Base UI) · MSW 3 · Vitest 5 · Testing Library · Playwright · Storybook 11 · oxlint · oxfmt · dependency-cruiser · lefthook.
