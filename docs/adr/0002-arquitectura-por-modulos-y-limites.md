# 0002 · Módulos que gritan el negocio y límites en CI

**Contexto.** En el proyecto anterior, las carpetas mezclaban idiomas, los features importaban el interior de otros, el router y los mocks eran ficheros gigantes centralizados y convivían varios patrones para lo mismo. Las reglas escritas en Markdown se erosionaron.

**Decisión.** `src/modules/<módulo>/<caso-de-uso>/{model,api,ui,hooks,pages,mocks}` con nombres del reglamento en español; `platform/` para lo transversal con estado; `shared/` para lo puro. Cada módulo expone **un `index.ts`** y, si tiene código solo de servidor (Route Handlers), un `servidor.ts` con `import "server-only"` para que el barrel del cliente no lo arrastre. `dependency-cruiser` (`pnpm limites`) hace cumplir: capas, entrada única por index, model puro, DTO dentro de api, nada de mocks en producción, la clave de servicio nunca en cliente. Ficheros ≤ 300 líneas (`pnpm tamano`).

**Consecuencias.** Borrar un caso de uso es borrar una carpeta. La IA lee poco contexto para trabajar en un caso. Mover algo entre capas exige un cambio explícito.

**Evita** el acoplamiento lateral sin contrato, los ficheros de 4 000 líneas que todos editan y los componentes de 60 KB.
