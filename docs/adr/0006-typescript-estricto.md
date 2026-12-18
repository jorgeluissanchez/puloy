# 0006 · TypeScript estricto

**Decisión.** `strict`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`, `erasableSyntaxOnly`, `noUnused*`. `tsc` es TypeScript 7 (`@typescript/native`); el paquete `typescript` es la 6 porque Next y Storybook aún usan su API.

**Evita** la fuente silenciosa de bugs del proyecto anterior, que tenía `strictNullChecks` apagado con datos del backend.
