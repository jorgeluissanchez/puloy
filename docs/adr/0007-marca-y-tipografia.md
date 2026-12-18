# 0007 · Marca 2027 y tipografía

**Contexto.** Manual de marca del Carnaval de Barranquilla 2027: Tradición #D10000, Río #429DE4, Alegría #F7C800, Sostenibilidad #3AA835, Institucional #102335; títulos en «Alegría» y cuerpo en «Volkswagen Serial».

**Decisión.**

- Tokens en `globals.css` (claro y oscuro), espejo en `shared/marca/paleta.ts` con test de contraste AA. `primary` = Tradición; `destructive` es otro color (#6B2A5E) para que el rojo de marca nunca signifique «borrar».
- **Alegría**: archivo oficial entregado por el cliente (`src/app/fuentes/alegria.ttf`, `next/font/local`), solo para display.
- **Figtree** (Google Fonts) sustituye a Volkswagen Serial, que es propietaria, hasta que el cliente entregue los archivos con licencia web; entonces se cambia en `src/app/fuentes.ts` sin tocar componentes.
- Logos oficiales no se recrean: `public/marca/README.md` lista los archivos esperados; mientras tanto, marcador de texto.

**Licencia de Alegría.** El .ttf no trae texto de licencia ni copyright en su tabla `name` (solo «Alegria Regular, Version 001.004», generado con Calligraphr el 08-09-2025) y su `fsType` es 0 (sin restricciones de incrustación). Falta confirmación escrita del titular de que puede servirse en web.
