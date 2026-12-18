# 0004 · Un solo patrón de formulario

**Contexto.** Convivían formularios con `useState` + validación manual y otros con TanStack Form + zod. La IA copiaba el que tuviera cerca.

**Decisión.** `useFormulario` de `shared/forms` (`createFormHook` de TanStack Form) con esquema zod en `model/` y campos registrados. Lo genera la CLI.

**Consecuencias.** Validación, errores accesibles y estado «sin cambios» iguales en toda la app.

**Evita** la deriva de patrones.
