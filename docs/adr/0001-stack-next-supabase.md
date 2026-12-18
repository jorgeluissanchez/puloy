# 0001 · Next.js 16 + Supabase + Vercel

**Contexto.** La especificación fija Supabase (Postgres, Auth, RLS, RPC) y despliegue en Vercel. Hay dos roles, una base pequeña y entrega el 12/01/2027.

**Decisión.** Next.js 16 (App Router, Cache Components, `proxy.ts`), React 19 con React Compiler, TanStack Query/Form, zod, Tailwind v4 + shadcn sobre Base UI, `@supabase/ssr`. Las páginas de `src/app` son finas; la lógica de cada pantalla vive en su módulo como componente cliente que consulta Supabase con RLS.

**Consecuencias.** Sin API propia: RLS y funciones SQL son el backend. Server Actions solo para lo que exige la clave de servicio (crear jurados, nueva contraseña) y Route Handlers para los PDF.

**Evita** el error anterior de mantener un cliente HTTP propio con varias convenciones de payload: aquí hay un solo cliente (supabase-js) y un solo contrato (PostgREST).
