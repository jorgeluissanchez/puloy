/** Reglas de dependencia (ADR 0002). Fallan en CI: la IA respeta lo que falla, no lo que dice un .md. */
const CU = "^src/modules/[^/]+/[^/]+"

/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    { name: "sin-ciclos", severity: "error", from: {}, to: { circular: true } },
    {
      name: "shared-no-importa-proyecto",
      comment: "shared es puro: no conoce plataforma, módulos ni app.",
      severity: "error",
      from: { path: "^src/shared" },
      to: { path: "^src/(platform|modules|app)" },
    },
    {
      name: "platform-solo-shared",
      severity: "error",
      from: { path: "^src/platform" },
      to: { path: "^src/(modules|app)" },
    },
    {
      name: "modulos-no-importan-app",
      severity: "error",
      from: { path: "^src/modules" },
      to: { path: "^src/app" },
    },
    {
      name: "entre-modulos-solo-index",
      comment: "Otro módulo se importa SOLO por su index.ts público.",
      severity: "error",
      from: { path: "^src/modules/([^/]+)/" },
      to: {
        path: "^src/modules/([^/]+)/.+",
        pathNot: ["^src/modules/$1/", "^src/modules/[^/]+/(index|servidor)\\.ts$"],
      },
    },
    {
      name: "app-solo-index-de-modulos",
      severity: "error",
      from: { path: "^src/app" },
      to: { path: "^src/modules/[^/]+/.+", pathNot: "^src/modules/[^/]+/(index|servidor)\\.ts$" },
    },
    {
      name: "model-es-puro",
      comment: "model/ no importa api, ui, hooks, pages ni mocks (TypeScript puro y testeable).",
      severity: "error",
      from: { path: `${CU}/model/` },
      to: { path: `${CU}/(api|ui|hooks|pages|mocks)/` },
    },
    {
      name: "api-no-conoce-vista",
      severity: "error",
      from: { path: `${CU}/api/` },
      to: { path: `${CU}/(ui|hooks|pages|mocks)/` },
    },
    {
      name: "ui-no-llama-api",
      comment: "ui/ es presentacional: recibe datos y callbacks. La orquestación va en hooks/ o pages/.",
      severity: "error",
      from: { path: `${CU}/ui/`, pathNot: "\\.(test|stories)\\.tsx?$" },
      to: { path: `${CU}/(api|hooks|pages|mocks)/` },
    },
    {
      name: "dto-no-sale-de-api",
      comment: "Los DTO del backend no salen de api/ (ni de mocks/, que los imitan).",
      severity: "error",
      from: { pathNot: [`${CU}/(api|mocks)/`, "\\.test\\.tsx?$"] },
      to: { path: `${CU}/api/dto\\.ts$` },
    },
    {
      name: "codigo-de-produccion-sin-mocks",
      severity: "error",
      from: { path: `${CU}/(model|api|ui|hooks|pages)/`, pathNot: "\\.(test|stories)\\.tsx?$" },
      to: { path: ["/mocks/", "^src/platform/backend-simulado", "^src/test/"] },
    },
    {
      name: "simulador-solo-desde-mocks-y-composicion",
      severity: "error",
      from: {
        pathNot: [
          "/mocks/",
          "^src/platform/backend-simulado",
          "^src/app/_composicion",
          "^src/test/",
          "\\.(test|stories)\\.tsx?$",
        ],
      },
      to: { path: "^src/platform/backend-simulado" },
    },
    {
      name: "servidor-no-en-cliente",
      comment: "La clave de servicio nunca llega al navegador.",
      severity: "error",
      from: { path: "/(ui|hooks|pages)/" },
      to: { path: "^src/platform/supabase/(servicio|servidor)\\.ts$" },
    },
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    exclude: { path: ["\\.next", "node_modules"] },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: "tsconfig.json" },
    enhancedResolveOptions: {
      exportsFields: ["exports"],
      conditionNames: ["import", "require", "node", "default", "types"],
    },
  },
}
