---
name: verificando-rapido
description: >-
  Escalera de verificación de Puloy: qué correr tras cada edición (lint del fichero, test relacionado), al cerrar
  una fase (typecheck, límites) y antes de entregar (px check, e2e, storybook). Usar antes de correr tests o build
  y al dar una tarea por terminada.
---

| Cuándo                                                | Qué                                                                                   |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Tras editar                                           | `pnpm exec oxlint <fichero>` · `pnpm test:related <fichero>`                          |
| Fin de fase                                           | `pnpm typecheck` · `pnpm limites` (en segundo plano)                                  |
| Antes de entregar                                     | `pnpm px check` (todo lo de CI salvo e2e/storybook)                                   |
| Si tocaste un flujo o una pantalla                    | `pnpm test:e2e` (build + 3 tamaños, ~minutos)                                         |
| Si tocaste `shared/ui`, `shared/components` o stories | `pnpm build-storybook` y `pnpm test:storybook`                                        |
| Si tocaste SQL                                        | `pnpm exec supabase test db` (necesita Docker); si no hay Docker, dilo explícitamente |

Reglas: lo que reporta un subagente no es evidencia; un error previo se nombra, no se arregla de paso; si algo falla, da el comando y el error exacto.
