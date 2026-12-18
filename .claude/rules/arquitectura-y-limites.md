---
paths: ["src/**"]
---

# Arquitectura y límites (ADR 0002)

| Capa              | Puede importar                                        | No puede                     |
| ----------------- | ----------------------------------------------------- | ---------------------------- |
| `src/shared`      | nada del proyecto                                     | platform, modules, app       |
| `src/platform`    | shared                                                | modules, app                 |
| `src/modules/<m>` | shared, platform, **index.ts** de otro módulo         | interior de otro módulo, app |
| `src/app`         | index.ts (y servidor.ts) de módulos, platform, shared | interior de módulos          |

Dentro de un caso de uso: `pages → hooks → api → model`, `ui → model`. `model/` no importa nada de su caso salvo otros `model/`.
`mocks/` solo lo importan `index.ts` del módulo, tests y el simulador. El código de producción nunca importa `mocks/` ni `backend-simulado`.

- Un caso de uso nuevo: `pnpm px new caso <modulo> <caso>` (no copies otro a mano).
- Algo usado por 3+ módulos sube a `platform/` (si tiene estado o contrato con el backend) o a `shared/` (si es puro).
- Nunca crees `commons/`, `utils/` genéricos ni barrels fuera de `index.ts` de módulo.
- Si `pnpm limites` falla, arregla la dependencia; no relajes la regla sin un ADR.
