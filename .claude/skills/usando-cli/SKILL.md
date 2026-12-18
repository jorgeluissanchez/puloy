---
name: usando-cli
description: >-
  Uso de `pnpm px` (scripts/px.mjs): new modulo|caso|rpc para generar esqueletos con tests en rojo, check para la
  verificación completa, tamano para el presupuesto de líneas y demo para el modo con backend simulado.
---

```bash
pnpm px new modulo <modulo>                 # index.ts, rutas.ts, raíz de query keys
pnpm px new caso <modulo> <caso>            # model + api + pages con tests en ROJO
pnpm px new rpc <modulo> <caso> <funcion>   # réplica de función SQL para el simulador + test en ROJO
pnpm px check [--rapido]                    # tipos, lint, límites, tamaño, formato, tests
pnpm px tamano                              # falla si algún fichero supera 300 líneas
pnpm px demo                                # next dev con NEXT_PUBLIC_DEMO=true
```

- Nunca copies un caso de uso existente para empezar otro: usa `new` (genera la estructura y los nombres correctos).
- El generador no sobreescribe ficheros existentes.
