# Arquitectura: Next como BFF, Supabase como back

El navegador **solo** habla con `/api/...` del propio Next. Los endpoints (route handlers) validan, aplican la sesión y
llaman a Supabase (Postgres + RLS + RPC, Auth y Storage) desde el servidor. Nadie fuera del servidor ve una clave ni un token.

```
navegador ──fetch /api/...──▶ Next (src/app/api/[...ruta]/route.ts)
  (TanStack Query,              │  enrutador (platform/api/enrutador.ts): ruta → zod → sesión → endpoint del módulo
   cookie httpOnly)             ▼
                         @supabase/ssr createServerClient (sesión de la cookie)  ──▶  Supabase: PostgREST/RLS, RPC, Auth, Storage
                         supabase-js con clave secreta (solo cuentas de Auth)    ──▶
```

## Piezas

| Pieza              | Dónde                                                           | Qué hace                                                                                                                                                                        |
| ------------------ | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ruta única         | `src/app/api/[...ruta]/route.ts`                                | Entrega toda petición `/api/*` a `enrutarApi`.                                                                                                                                  |
| Tabla de endpoints | `src/app/_composicion/api.ts`                                   | Junta las rutas de cada módulo (`modules/<m>/servidor.ts`) y `platform/archivos`.                                                                                               |
| Enrutador          | `src/platform/api/enrutador.ts`                                 | Empareja método + patrón (`/eventos/:id`), crea el contexto, valida el cuerpo con zod, traduce errores y copia las cookies renovadas a la respuesta. `Cache-Control: no-store`. |
| Endpoints          | `src/modules/<m>/<caso>/api/servidor.ts`                        | Delgados: `requerir(rol?)` → cuerpo zod → consulta con `supabase` (sesión) → mapper → JSON de dominio.                                                                          |
| Cliente HTTP       | `src/platform/api/cliente.ts` (`api.get/post/put/patch/delete`) | Lo usan los `queryOptions` y mutaciones existentes (mismas query keys, misma UI). Lanza `ErrorDeApi` con `message` y `status`.                                                  |
| Sesión             | `src/platform/supabase/servidor.ts`                             | `createServerClient` con las cookies de la petición; cookies **httpOnly**, `SameSite=Lax`, `Secure` en producción.                                                              |
| Refresco de sesión | `src/proxy.ts` (páginas) y el enrutador (`/api`)                | El proxy refresca y aplica el acceso por rol antes de renderizar; en `/api` el propio cliente de la petición refresca y fija las cookies.                                       |
| Clave secreta      | `src/platform/supabase/servicio.ts`                             | `server-only`. Solo `POST /api/jurados` y `POST /api/jurados/:id/contrasena` (Auth admin).                                                                                      |

### Clientes por endpoint

- **Cliente de la sesión (RLS aplica como el usuario)**: todos los endpoints de datos, Storage y las RPC (`submit_score`,
  `annul_score`, `get_ranking`, `get_report_data`). Las reglas de negocio siguen en SQL.
- **Cliente de servicio (clave secreta)**: solo crear cuentas de jurado y cambiar su contraseña (Auth admin). Antes de usarlo,
  el endpoint exige `requerir("admin")` y `crearJuradoCon` vuelve a comprobarlo con la sesión.
- `requerir()` además de RLS: da 401/403 claros (la UI lleva a «volver a entrar» o explica el permiso) sin llegar a la base.

## Mapa de endpoints

Rol: `sesión` = cualquiera con sesión (RLS filtra); `admin` / `jurado` = 403 para el otro rol.

| Método y ruta                                                               | Rol            | Hace                                                                                                                                    | Hook / función del front                                                        |
| --------------------------------------------------------------------------- | -------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `POST /api/auth/login` `{usuario, contrasena}`                              | público        | `signInWithPassword` con `<usuario>@jurados.local`; deja la sesión en cookie httpOnly. → `{rol, destino}`; 401 `credenciales_invalidas` | `iniciarSesion`                                                                 |
| `POST /api/auth/logout`                                                     | público        | `signOut` y borra cookies. 204                                                                                                          | `BotonCerrarSesion`, `cerrarSesion`                                             |
| `GET /api/auth/sesion`                                                      | sesión         | `{id, rol, inicio}`                                                                                                                     | (disponible)                                                                    |
| `GET /api/eventos`                                                          | sesión         | Eventos (admin: todos; jurado: los asignados)                                                                                           | `eventosQuery` (y la lista de eventos de jurados)                               |
| `POST /api/eventos`                                                         | admin          | Crea evento (`esquemaEvento`)                                                                                                           | `useCrearEvento`                                                                |
| `GET /api/eventos/:id`                                                      | sesión         | Detalle                                                                                                                                 | `eventoQuery`                                                                   |
| `PUT /api/eventos/:id`                                                      | admin          | Edita                                                                                                                                   | `useActualizarEvento`                                                           |
| `PATCH /api/eventos/:id/interruptores` `{interruptor, valor}`               | admin          | Abre/cierra calificación o publica ranking                                                                                              | `useCambiarInterruptor`                                                         |
| `GET /api/eventos/:id/categorias` · `POST`                                  | sesión · admin | Lista / crea categoría                                                                                                                  | `categoriasQuery`, `useGuardarCategoria`                                        |
| `PUT /api/categorias/:id` · `DELETE`                                        | admin          | Edita / borra                                                                                                                           | `useGuardarCategoria`, `useBorrarCategoria`                                     |
| `GET /api/eventos/:id/agrupaciones` · `POST` `{valores, conContacto}`       | sesión · admin | Programa (RF-11) / crea agrupación + representante                                                                                      | `agrupacionesQuery`, `useGuardarAgrupacion`                                     |
| `GET /api/agrupaciones/:id` · `PUT` · `DELETE`                              | admin          | Ficha / edita / borra                                                                                                                   | `fichaAdminQuery`, `useGuardarAgrupacion`, `useBorrarAgrupacion`                |
| `PUT /api/agrupaciones/:id/descalificacion` `{motivo \| null}`              | admin          | Descalifica o revierte                                                                                                                  | `useDescalificacion`                                                            |
| `GET /api/jurados` · `POST` `{nombres, apellidos}`                          | admin          | Lista / crea cuenta (clave secreta) → `{ok, credenciales}`                                                                              | `juradosQuery`, `crearJurado`                                                   |
| `GET /api/jurados/fichas`                                                   | admin          | Jurados con eventos y avance                                                                                                            | `fichasJuradosQuery`                                                            |
| `POST /api/jurados/:id/contrasena`                                          | admin          | Contraseña nueva (clave secreta)                                                                                                        | `nuevaContrasena`                                                               |
| `GET /api/eventos/:id/jurados` · `POST` `{juradoId}`                        | admin          | Asignados / asignar                                                                                                                     | `juradosDelEventoQuery` (+ contadores), `useAsignarJurado`, `useAsignarAEvento` |
| `DELETE /api/eventos/:id/jurados/:juradoId`                                 | admin          | Quitar (falla con `juror_has_scores`)                                                                                                   | `useQuitarJurado`                                                               |
| `GET /api/eventos/:id/jurados/avance`                                       | admin          | Agrupaciones + calificaciones para el collar                                                                                            | `avanceJuradosQuery` (jurados)                                                  |
| `GET /api/eventos/:id/avance`                                               | admin          | Avance por jurado (resumen)                                                                                                             | `avanceJuradosQuery` (evaluación)                                               |
| `GET /api/eventos/:id/calificaciones`                                       | sesión         | Admin: todas; jurado: las suyas (RLS)                                                                                                   | `calificacionesEventoQuery`                                                     |
| `POST /api/calificaciones/:id/anulacion` `{motivo}`                         | admin          | RPC `annul_score`                                                                                                                       | `useAnularCalificacion`                                                         |
| `GET /api/mis-eventos` · `GET /api/mis-eventos/:id`                         | sesión         | Eventos del jurado con su avance / agrupaciones por calificar                                                                           | `misEventosQuery`, `eventoParaCalificarQuery`                                   |
| `GET /api/criterios`                                                        | sesión         | Criterios y pesos                                                                                                                       | `criteriosQuery`                                                                |
| `GET /api/calificar/:grupoId`                                               | sesión         | Ficha para calificar                                                                                                                    | `fichaQuery`                                                                    |
| `GET /api/calificar/:grupoId/calificaciones`                                | sesión         | Filas validadas (el navegador las mapea: `enviadaEn` es `Date`)                                                                         | `calificacionesQuery`                                                           |
| `POST /api/calificar/:grupoId/calificaciones` `{notas, penalizada, motivo}` | jurado         | RPC `submit_score` → `{id}`                                                                                                             | `useEnviarCalificacion`                                                         |
| `GET /api/eventos/:id/ranking`                                              | sesión         | RPC `get_ranking` (jurado: solo publicado)                                                                                              | `rankingQuery`                                                                  |
| `GET /api/eventos/:id/orden-salida`                                         | sesión         | `[{id, orden}]` (el navegador arma el `Map`)                                                                                            | `ordenDeSalidaQuery`                                                            |
| `GET /api/eventos/:id/reportes/:tipo`                                       | admin          | PDF `resultados` o `ganadores` (antes en `/admin/eventos/:id/reportes/:tipo`)                                                           | enlace de `PanelReportes`                                                       |
| `POST /api/archivos` (multipart `archivo`, `carpeta`)                       | admin          | Sube al bucket privado `archivos` (png/jpeg/webp/pdf ≤ 10 MB) → `{ruta}`                                                                | `subirArchivo` (`@/platform/archivos`)                                          |
| `GET /api/archivos?ruta=…[&descargar=1]`                                    | sesión         | URL firmada de 5 min `{url, expiraEn}`; con `descargar`, 302 a ella                                                                     | `urlFirmada`, `enlaceArchivo`                                                   |
| `DELETE /api/archivos?ruta=…`                                               | admin          | Borra el objeto                                                                                                                         | —                                                                               |

## Validación y errores

- Cuerpos con zod en el servidor (los mismos esquemas de `model/` que usa el formulario). Falla → `400 {error:{code:"datos_invalidos", detalles}}`.
  Las reglas que dependen de datos (`invalid_values`, noche fuera del evento, orden repetido…) las sigue diciendo la base.
- Formato único: `{ "error": { "code": "...", "message": "..." } }`. `message` conserva el código de la base
  (`scoring_disabled`, o el texto con el nombre de la restricción) y el navegador lo traduce con `mensajeDeError` como antes.
- Estados: 401 sin sesión/vencida (`tipoDeError` → «Tu sesión venció»), 403 `not_allowed`/`not_assigned`/`ranking_not_published`
  y RLS (`42501`), 404 `PGRST116`, 409 reglas de negocio y restricciones (`23505`, `23503`, `23514`), 422 valores/motivos,
  500 `error_interno` (el detalle solo va al log del servidor). Sin red, `fetch` falla y la UI muestra «Reintentar».

## Storage

- Bucket **privado** `archivos` creado en la migración inicial con políticas en `storage.objects`: leer = cualquier sesión
  (solo sirve para firmar URLs), escribir/borrar = admin (`public.is_admin()`). pgTAP en `supabase/tests/00_esquema.test.sql`.
- Hoy la app no guarda imágenes ni fotos en datos (logos y afiches son estáticos de `public/`). El bucket y `/api/archivos`
  quedan listos para fotos de agrupaciones o PDF firmados; para enlazar un archivo a una fila basta una columna `*_path text`
  con la ruta devuelta (no se añadió ninguna columna).

## Modo demo (`NEXT_PUBLIC_DEMO=true`, `pnpm dev:demo`, e2e)

Decisión: **los mismos endpoints `/api` corren también en demo**; lo único que cambia es a qué Supabase hablan. Sin
`SUPABASE_URL`, en demo el servidor apunta a `http://localhost:$PORT/demo-supabase`, donde el route handler de siempre sirve el
Supabase simulado (MSW: Auth, PostgREST, Storage y las RPC replicadas con los mismos códigos de error). Así demo, tests y e2e
ejercitan el BFF real, y el navegador no necesita MSW ni claves. Las claves de demo (`clave-anon-de-demo`, `clave-servicio-demo`)
solo existen si `NEXT_PUBLIC_DEMO=true`; las cuentas demo (`admin`/`Admin2027!`, jurados `/Jurado2027!`) viven en la semilla
del simulador y en `supabase/seed.sql`.

En Vitest, `src/test/api.ts` entrega `*/api/*` al mismo `enrutarApi` (con un tarro de cookies que hace de navegador) y,
detrás, MSW simula Supabase en `http://supabase.test`.

## Variables de entorno

| Variable                   | Dónde             | Notas                                                                                                                                            |
| -------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `SUPABASE_URL`             | servidor          | Acepta `NEXT_PUBLIC_SUPABASE_URL` (nombre anterior).                                                                                             |
| `SUPABASE_PUBLISHABLE_KEY` | servidor          | `sb_publishable_…`. Acepta `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` o la anon heredada `NEXT_PUBLIC_SUPABASE_ANON_KEY`. El navegador ya no la usa. |
| `SUPABASE_SECRET_KEY`      | servidor, secreta | `sb_secret_…`. Acepta `SUPABASE_SERVICE_ROLE_KEY`. Nunca `NEXT_PUBLIC_`.                                                                         |
| `NEXT_PUBLIC_DEMO`         | ambos             | `true` solo en demo/e2e.                                                                                                                         |

En Vercel: las tres de Supabase como variables de entorno del proyecto (la secreta marcada como _Sensitive_), sin prefijo
`NEXT_PUBLIC_`, y `NEXT_PUBLIC_DEMO=false`.
