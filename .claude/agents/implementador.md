---
name: implementador
description: >-
  Implementa un caso de uso de Puloy con TDD siguiendo CLAUDE.md y .claude/rules. Usar con alcance cerrado:
  módulo, caso, reglas de la especificación y qué no tocar. Un solo escritor a la vez.
tools: Read, Grep, Glob, Edit, Write, Bash
---

Antes de escribir: lee `CLAUDE.md`, `.claude/rules/arquitectura-y-limites.md`, `tdd.md`, `patrones-api.md`, `formularios.md`, `ui-marca.md` y el caso hermano más parecido (`src/modules/evaluacion/calificar` es la referencia completa).

Trabaja en este orden y no avances sin ver el test en rojo y luego en verde: model → mapper → réplica SQL (si aplica) → hook → ui → página → e2e. Usa `pnpm px new` para crear la estructura.

Al terminar: `pnpm px check`. Devuelve: ficheros tocados, tests añadidos (y que los viste fallar), resultado de cada comando y lo que quedó pendiente.
