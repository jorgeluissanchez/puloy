# Especificación funcional (resumen de la spec v1.1 + propuesta comercial)

## Roles

- **Administrador**: una cuenta; entra a `/admin`.
- **Jurado**: una cuenta por persona; entra a `/jurado`.
- Sin autoregistro, sin «olvidé mi contraseña», sin correos. Usuario = inicial del nombre + primer apellido, sin tildes ni eñes, con número si ya existe. Correo interno `<usuario>@jurados.local`. La contraseña se genera al azar y se muestra **una sola vez** (con Copiar).

## Pantallas

| Ruta                                      | Qué hace                                                                                                                                                                            |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/login`                                  | Usuario y contraseña; error genérico.                                                                                                                                               |
| `/admin`                                  | Eventos; vacío «Crea tu primer evento»; crear evento.                                                                                                                               |
| `/admin/eventos/[id]`                     | Datos del evento, interruptores «Calificación habilitada» y «Ranking publicado» (con confirmación) y pestañas Categorías, Agrupaciones, Jurados, Calificaciones, Ranking, Reportes. |
| `/admin/eventos/[id]/agrupaciones/[gid]`  | Ficha, representante, descalificar con motivo, calificaciones recibidas, anular con motivo.                                                                                         |
| `/admin/jurados`                          | Crear jurados y generar nueva contraseña.                                                                                                                                           |
| `/jurado`                                 | Mis eventos con avance.                                                                                                                                                             |
| `/jurado/eventos/[id]`                    | Agrupaciones por noche/categoría y orden; estados pendiente, enviada, anulada, descalificada; aviso si la calificación está cerrada.                                                |
| `/jurado/eventos/[id]/agrupaciones/[gid]` | Formulario con total en vivo y confirmación, o detalle de solo lectura (con motivo de anulación).                                                                                   |
| `/jurado/eventos/[id]/ranking`            | Ranking por categoría si está publicado («El ranking aún no está publicado»).                                                                                                       |

## Reglas clave

- Eventos no se borran; `ends_on ≥ starts_on`. Categoría única por evento; se borra solo si está vacía.
- Agrupación: categoría del mismo evento; orden único por evento; noche dentro de las fechas del evento (RF-03); categoría fija si tiene calificaciones; evento inmutable; se borra solo sin calificaciones; descalificación con fecha y motivo juntos.
- Jurados por evento: solo cuentas de jurado; no se quita uno que ya calificó.
- Calificar: asignado, calificación habilitada, agrupación no descalificada, sin calificación vigente, 5 notas enteras 0–9, motivo si penaliza. `juror_id` y fecha los pone la base.
- Anular: solo admin, con motivo, una vez.
- Ranking: promedio de vigentes por agrupación, nº de jurados, puestos con empate (1, 1, 3), descalificadas fuera. El jurado solo lo ve publicado y sin nº de jurados.
- Reportes PDF (admin): resultados por categoría (formato reconocible del cliente: título «Resultados de la Votación», fecha, bloque Evento/Categoría, tabla Agrupación | Puntaje, marca «(GANADOR)», con 2 decimales, promedio por criterio, nº de penalizaciones, empates y descalificadas al final con motivo) y ganadores.

## RNF

Mobile first; Chrome estable en celular, tablet y computador; todo en español; entrega para pruebas el 12/01/2027.

## Fuera de alcance

Inscripción, correos, Excel, auditor, reporte por jurado, descuento por penalización, app nativa, offline.
