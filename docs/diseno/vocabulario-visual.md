# Vocabulario visual

Una sola semántica en todas las pantallas. Tokens en `src/app/globals.css` (espejo en `src/shared/marca/paleta.ts`, con test de contraste AA). La dirección narrativa de carnaval (papel, orla, ilustraciones) no cambia: este documento fija **qué significa** cada color, tamaño y forma.

## Color = significado

| Significado                          | Token                            | Dónde                                                               | Texto encima       |
| ------------------------------------ | -------------------------------- | ------------------------------------------------------------------- | ------------------ |
| **Acción principal** (una por vista) | `primary` (Tradición #D10000)    | «Entrar», «Revisar y enviar», «Enviar calificación», «Crear jurado» | Blanco (5,9:1)     |
| **Abierto / éxito**                  | `exito` (Sostenibilidad #3AA835) | Calificación habilitada, barras de avance, toasts de éxito          | Institucional      |
| **Información / enviado**            | `info` (Río #429DE4)             | Insignia «Enviada»                                                  | Institucional      |
| **Atención / pendiente**             | `aviso` (Alegría #F7C800)        | Insignia «Pendiente», aviso «Sin conexión», penalización            | Institucional      |
| **Destructivo**                      | `destructive` (#6B2A5E, ciruela) | Anular, descalificar, quitar jurado, borrar; alertas de error       | Blanco             |
| **Cerrado / neutro**                 | `muted` + `border`               | Calificación cerrada, anulada, deshabilitado                        | `muted-foreground` |

Reglas:

- El rojo de marca **nunca** destruye ni señala error: un jurado veterano lo lee como «sigue aquí». Destruir y fallar usan ciruela.
- El color nunca va solo: cada estado lleva icono + palabra (`InsigniaEstado`: reloj «Pendiente», check «Enviada», flecha «Anulada», prohibido «Descalificada»).
- Deshabilitado siempre con su motivo escrito cerca (Alert «No puedes calificar ahora» + motivo, o «Enviando…» en el propio botón).

## Tipografía

| Nivel                  | Uso                                                   | Clase                                |
| ---------------------- | ----------------------------------------------------- | ------------------------------------ |
| Display / h1 artístico | Nombre del evento, login, ganador                     | `font-titulo` (Alegría), solo aquí   |
| h1 de trabajo          | Nombre de la agrupación, títulos de sección admin     | Figtree 700, 2 / 2.5 rem             |
| h2                     | Secciones («Tu calificación», «Calificación enviada») | 1.5 / 1.75 rem                       |
| Cuerpo                 | Textos, ayudas                                        | 1 rem, interlineado 1.5              |
| Pequeño / leyenda      | Metadatos (categoría · noche), pesos                  | 0.875 / 0.75 rem, `muted-foreground` |
| Cifras                 | Notas, puntajes, tablas                               | `tabular-nums`, 700                  |

Inputs ≥ 16 px (evita el zoom de iOS). Mayúscula inicial, nunca todo en mayúsculas salvo la leyenda mono de la cabecera.

## Espaciado y forma

- Escala de 4 px; entre bloques de una pantalla `gap-4`/`gap-5`; dentro de una tarjeta `p-4`, `gap-3`.
- Radio `--radius: 0.75rem`; tarjetas `rounded-xl`, piezas protagonistas `rounded-2xl`.
- **Lo tocable se reconoce**: borde visible, ≥ 44 × 44 px (botones de nota 48 px de alto, botón de envío 48 px), cursor de mano y cambio de fondo al pasar. El texto que no se toca no lleva borde ni subrayado.
- Foco visible en todo: anillo de 3 px (`ring-ring/60`); en la cabecera oscura, anillo blanco.

## Movimiento

Solo `transform` y `opacity`, y solo con propósito: el botón de nota se hunde al tocar (`active:scale-95`, 150 ms), el sello de «Calificación enviada» confirma el éxito, la entrada del login ocurre una vez por sesión. Con `prefers-reduced-motion` todo queda en su estado final (`globals.css`).

## Retroalimentación por toque

| Toque                                                               | Respuesta inmediata                                                                                         |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Nota 0–9                                                            | Se rellena el botón, el círculo del criterio muestra la cifra y el total en vivo se recalcula               |
| Interruptor (Penalizar, Calificación habilitada, Ranking publicado) | Cambia el pulgar; los del evento piden confirmación y avisan con toast específico                           |
| Revisar y enviar                                                    | Diálogo con las 5 notas y el total; luego «Enviando…» en el botón y anuncio `aria-live`                     |
| Copiar datos de acceso                                              | El botón cambia a «Copiado»                                                                                 |
| Error                                                               | Alerta ciruela con qué pasó y el siguiente paso (Reintentar / Volver a entrar / avisar a la administración) |
