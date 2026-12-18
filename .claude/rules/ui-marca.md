---
paths: ["src/**/*.tsx", "src/app/globals.css", "src/shared/marca/**"]
---

# Marca Carnaval de Barranquilla 2027

## Colores (tokens en `src/app/globals.css`, espejo en `src/shared/marca/paleta.ts`, test de contraste AA)

| Token                          | Hex     | Uso                                                                                           |
| ------------------------------ | ------- | --------------------------------------------------------------------------------------------- |
| `tradicion` → `primary`        | #D10000 | Botón principal, cápsulas de fecha. Texto **blanco** (5,9:1). **Nunca** para borrar/anular.   |
| `rio` → `info`                 | #429DE4 | Estado «Enviada», información. Texto **Institucional** (blanco no pasa AA).                   |
| `alegria` → `aviso`            | #F7C800 | Estado «Pendiente», avisos, mariposas decorativas. Texto **Institucional**.                   |
| `sostenibilidad` → `exito`     | #3AA835 | Éxito, barras de avance. Poco uso. Texto Institucional.                                       |
| `institucional` → `foreground` | #102335 | Texto principal, cabecera, fondo del modo oscuro.                                             |
| `destructive`                  | #6B2A5E | Acciones destructivas (anular, descalificar, quitar). Distinto del rojo de marca a propósito. |

## Tipografía

- **Alegría** (`font-titulo`, `src/app/fuentes/alegria.ttf`): solo display — h1/h2, títulos de página, cifras grandes de puntaje y ranking, cápsulas de fecha. Nunca cuerpo, formularios ni tablas. Sin tracking extra ni mayúsculas forzadas.
- **Figtree** (`font-sans`, 400/500/600/700): todo lo demás; sustituye a Volkswagen Serial hasta tener licencia (ADR 0007). `tabular-nums` en puntajes y tablas.
- Escala (mobile → md): display 2.5/3 rem, h1 2/2.5, h2 1.5/1.75, h3 1.25, cuerpo 1, pequeño 0.875, leyenda 0.75. Interlineado títulos 1.05–1.15, cuerpo 1.5. Inputs ≥ 16 px.

## Formas

Píldoras y radios generosos (`--radius: 1rem`, `rounded-full` en cápsulas y selector de notas). Mariposas amarillas solo como motivo discreto. Logos: **no recrearlos**; marcador de texto `MarcaCarnaval` hasta tener los SVG oficiales (`public/marca/README.md`).

## Reglas de UI

Mobile first; textos con mayúscula inicial; un botón principal por vista; confirmación antes de lo irreversible; estados vacíos con una acción («Crea tu primer evento»).
