# Logos oficiales

Coloca aquí los archivos **oficiales** entregados por Carnaval de Barranquilla (no se recrean ni se dibujan):

- `logo-fiesta-horizontal.svg` — logo del Carnaval 2027 «A otro nivel», versión horizontal.
- `logo-alcaldia.svg` — co-branding de la Alcaldía de Barranquilla.

Hasta entonces la app muestra el texto «Carnaval de Barranquilla 2027» (`src/shared/components/marca-carnaval.tsx`).

## Afiche 2027 en el login

El login usa el afiche oficial del Carnaval de Barranquilla 2027 (entregado por el cliente para Puloy) por
capas vectoriales sueltas en `public/ilustraciones/afiche/capas/` (escena, logo, titular, fecha, lema y cada
mariposa con su aleteo). Se regeneran con `pnpm afiche`; no hay versiones PNG/WebP/AVIF.
