# Ilustración del desfile

Entregada por el cliente para Puloy. Hoy no se usa en ninguna pantalla; si se usa, se sirve como SVG (nunca raster).

| Fichero                         | Qué es                                                                              |
| ------------------------------- | ----------------------------------------------------------------------------------- |
| `desfile-carnaval.original.svg` | Trazado automático tal cual llegó (3168 × 2448, 5991 paths, 4,5 MB). No se edita.   |
| `desfile-carnaval.svg`          | Limpio y en capas (viewBox recortado `0 470 3168 1530`, ~2 MB). Fuente para animar. |
| `personajes/*.svg`              | Un SVG por personaje, recortado a su caja.                                          |

## Regenerar

```bash
pnpm ilustraciones   # limpia, agrupa y compara con el original
```

El script (`scripts/ilustraciones.mjs`) quita el fondo blanco a pantalla completa, el rótulo «PERSONAJES» y los
puntos sueltos (caja < 16 px²), redondea a 1 decimal, elimina `opacity="1.000000"`/`stroke="none"`, acorta los
colores y une en un solo `path` las piezas consecutivas del mismo color dentro de cada capa. Al final imprime el
porcentaje de píxeles distintos frente al original (última ejecución: 7,8 % con umbral 48/765, casi todo en bordes de
trazos finos, por el cambio de orden de pintado al agrupar; a simple vista el dibujo es el mismo).

## Capas (`<g id>`)

Agrupadas por la posición del centro de cada pieza (clusterizado por caja; revisable a mano en Inkscape/Figma):

- `fondo-flores`: flores y tallos del suelo.
- `mariposa-1` … `mariposa-49`: cada mariposa amarilla por separado, de izquierda a derecha.
- `fuegos-artificiales-1` (sobre las cumbiamberas) y `fuegos-artificiales-2` (sobre el garabato).
- Personajes, de izquierda a derecha: `rey-momo`, `reina-azul`, `cumbiambera-rosa`, `cumbiambera-azul`, `garabato`,
  `marimonda`, `congo`, `torito-negro-de-lanza`, `guerrero-escudo-leon`, `tamborero`.

Pendiente: subgrupos por parte del cuerpo (brazos, sombrero, falda) — el trazado automático no los separa y el
corte por caja no es fiable; conviene hacerlo a mano sobre `personajes/*.svg`. Las fronteras entre personajes
vecinos que se solapan (cumbiamberas, congo/torito) pueden tener piezas en el grupo de al lado.

## Qué se puede animar

Mariposas (vuelo, aleteo con `scaleX` por grupo), fuegos (aparición radial con opacidad), flores (balanceo con
`rotate` desde la base) y cada personaje (vaivén, salto) moviendo su `<g>` con `transform`. Solo `transform` y
`opacity`, y con `prefers-reduced-motion` quieto.# Afiche oficial 2027 (login)

Entregado por el cliente para Puloy. Pieza oficial: no se retocan el logo de la Alcaldía, el titular ni el lema.
Todo es vector: **nunca** se sirve rasterizado (ni WebP, ni AVIF, ni PNG).

| Fichero                                   | Qué es                                                                                                                                   |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `afiche-carnaval-2027.original.svg`       | Vectorial completo del cliente (1080 × 834, 1478 paths). No se edita. Fuente de la ilustración y las mariposas.                          |
| `afiche-carnaval-2027-texto.original.svg` | Exportación de Figma (792 × 612; ilustración en JPEG con máscaras). No se edita. Fuente del bloque de marca, cuyos vectores son mejores. |
| `afiche-carnaval-2027.svg`                | **Pieza editable**: combinada, en capas, viewBox `0 110 1080 615`. Abre en Figma/Illustrator con capas nombradas (`<g id>` + `<title>`). |
| `personajes/{torito,perro,mariposa}.svg`  | Recortes por personaje.                                                                                                                  |

Regenerar todo: `pnpm afiche` (`scripts/afiche.mjs`). Al final imprime los paths por capa y los píxeles distintos
frente al original (última ejecución: 1,42 %, todo en el texto, por los vectores de mejor calidad).

## Árbol de capas (de atrás hacia delante)

```
svg  <title> <desc> <defs><style> .c-amarillo … </style>
├─ g#ilustracion          orden de pintado original; tramos <g class="parte-torito|parte-perro|parte-garabatos-fondo">
├─ g#mariposas
│  └─ g#mariposa-01 … g#mariposa-10   (de arriba abajo; data-pivote="x y", transform-box: view-box, transform-origin en el cuerpo)
│     ├─ g.ala-izquierda / g.ala-derecha   (si el trazado las separa)
│     └─ g.cuerpo                          (línea oscura del cuerpo)
└─ g#marca                transform="scale(1.36364 1.36275)" (de 792 × 612 a 1080 × 834)
   ├─ g#logo-alcaldia
   ├─ g#titular
   ├─ g#fecha
   └─ g#lema
```

Limitaciones honestas del trazado de origen:

- Los personajes de la ilustración se pintan entrelazados (un detalle del torito va sobre un trazo del perro y al
  revés). Agruparlos en un solo `<g>` cambiaba el dibujo (4,3 % de píxeles), así que cada personaje es un conjunto de
  tramos con la misma clase. Subgrupos finos (cuernos, gafas, collar…) no se pueden sacar automáticamente: se hacen
  a mano en Figma sobre `personajes/*.svg`.
- En 8 de las 10 mariposas las dos alas son un solo path (`mariposa-01…05, 08…10`): para aletear se escala el
  grupo entero en X desde el pivote; en `mariposa-06` y `07` las alas están separadas.

## Paleta (clases `.c-*`)

amarillo `#ffc603`, rojo `#fe0405`, verde `#01a934`, azul `#01b1ee`, azul oscuro `#0d2436`, negro `#030202`,
blanco `#ffffff`. Los fills casi iguales del trazado automático se normalizan al más cercano (distancia < 48).

## Animar una mariposa

```css
#mariposa-03 {
  animation: aletear 0.6s ease-in-out infinite alternate;
}
#mariposa-06 .ala-izquierda,
#mariposa-06 .ala-derecha {
  transform-box: view-box;
  transform-origin: inherit;
}
#mariposa-06 .ala-izquierda {
  animation: ala 0.5s ease-in-out infinite alternate;
}
@keyframes aletear {
  to {
    transform: scaleX(0.6);
  }
}
@keyframes ala {
  to {
    transform: scaleX(0.4);
  }
}
@media (prefers-reduced-motion: reduce) {
  #mariposas * {
    animation: none;
  }
}
```

El `transform-origin` ya está en cada `g#mariposa-NN` (su pivote), así que no se descoloca.

## Servido en el login (`public/ilustraciones/afiche/`, mismo viewBox, superpuestas exactas)

- `afiche-base.svg` — ilustración, logo y lema (~510 KB: fichero estático con caché larga y `preload`, no inline).
- `titular-fecha.svg` — se despega en la intro.
- `mariposas.svg` — flotan tras la intro.
