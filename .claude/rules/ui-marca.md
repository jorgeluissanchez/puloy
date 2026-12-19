---
paths: ["src/**/*.tsx", "src/app/globals.css", "src/shared/marca/**"]
---

# Marca Carnaval de Barranquilla 2027

## Colores (tokens en `src/app/globals.css`, espejo en `src/shared/marca/paleta.ts`, test de contraste AA)

| Token                          | Hex     | Uso                                                                                           |
| ------------------------------ | ------- | --------------------------------------------------------------------------------------------- |
| `tradicion` → `primary`        | #D10000 | Botón principal. Texto **blanco** (5,9:1). **Nunca** para borrar/anular.                      |
| `rio` → `info`                 | #429DE4 | Estado «Enviada», información. Texto **Institucional** (blanco no pasa AA).                   |
| `alegria` → `aviso`            | #F7C800 | Estado «Pendiente», avisos, mariposas decorativas. Texto **Institucional**.                   |
| `sostenibilidad` → `exito`     | #3AA835 | Éxito, barras de avance. Poco uso. Texto Institucional.                                       |
| `institucional` → `foreground` | #102335 | Texto principal, cabecera, fondo del modo oscuro.                                             |
| `destructive`                  | #6B2A5E | Acciones destructivas (anular, descalificar, quitar). Distinto del rojo de marca a propósito. |

## Tipografía

- **Alegría** (`font-titulo`, `src/app/fuentes/alegria.ttf`): solo el nombre del evento y títulos de página grandes (h1), y el título arqueado (`TituloArqueado`). Nunca en etiquetas pequeñas, insignias, cifras de trabajo, formularios ni tablas.
- **Figtree** (`font-sans`, 400/500/600/700): todo lo demás; sustituye a Volkswagen Serial hasta tener licencia (ADR 0007). `tabular-nums` en puntajes y tablas.
- Escala (mobile → md): display 2.5/3 rem, h1 2/2.5, h2 1.5/1.75, h3 1.25, cuerpo 1, pequeño 0.875, leyenda 0.75. Interlineado títulos 1.05–1.15, cuerpo 1.5. Inputs ≥ 16 px.

## Formas e ilustración

Radios contenidos (`--radius: 0.75rem`). Ilustración plana y propia en `shared/components/ilustraciones.tsx`, `afiche.tsx` y `mariposa.tsx`: rombos de marimonda, cayenas, sol de rayos, trompeta, maracas y mariposa amarilla. Sin fotos, sin grano y sin haces de luz. Una sola firma en la cabecera: `GuardaRombos`. Las piezas protagonistas (login, inicio del jurado, «Calificación enviada», ganador y portada del evento) usan `papel` y `orla`; las pantallas de trabajo (calificar, tablas) quedan sobrias. Logos: **no recrearlos** (`public/marca/README.md`). Referencias de diseño: themagicalpantry.com, booleansequence, quynh.moe y fineacts.co.

## Movimiento

Solo transform y opacity. La entrada del login es la propia pantalla armándose (clase `secuencia`): corre una vez por sesión y se corta al tocar o al escribir. Transiciones entre pantallas con `<ViewTransition>` (clase `pagina` y nombres compartidos `agrupacion-<id>` y `evento-<id>`). Con `prefers-reduced-motion` se muestra el estado final estático.

## Reglas de UI

Mobile first; textos con mayúscula inicial; un botón principal por vista; confirmación antes de lo irreversible; estados vacíos con una acción («Crea tu primer evento»).
