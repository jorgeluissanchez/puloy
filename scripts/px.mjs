#!/usr/bin/env node
// CLI del proyecto: `pnpm px <comando>`. Genera el esqueleto correcto (con tests que fallan primero) y verifica.
import { spawnSync } from "node:child_process"
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs"
import { dirname, join, relative } from "node:path"

const [comando, ...args] = process.argv.slice(2)
const LIMITE_LINEAS = 300
const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/

const ayuda = `
pnpm px <comando>

  new modulo <modulo>                 Módulo nuevo (index.ts público, rutas.ts, shared/)
  new caso <modulo> <caso>            Caso de uso: model, api, ui, hooks, pages, mocks + tests en ROJO
  new rpc <modulo> <caso> <funcion>   Réplica de una función SQL para el simulador + test en ROJO
  check [--rapido]                    typecheck, lint, límites, tamaño, formato y tests (resumen)
  tamano                              Ficheros de más de ${LIMITE_LINEAS} líneas (falla si hay)
  demo                                next dev con el backend simulado (MSW)
`

const pascal = (s) =>
  s
    .split("-")
    .map((p) => p[0].toUpperCase() + p.slice(1))
    .join("")
const camel = (s) => s.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase())

function escribir(ruta, contenido) {
  if (existsSync(ruta)) {
    console.log(`  = ${ruta} (ya existe, no se toca)`)
    return
  }
  mkdirSync(dirname(ruta), { recursive: true })
  writeFileSync(ruta, contenido)
  console.log(`  + ${ruta}`)
}

function exigirKebab(...nombres) {
  for (const n of nombres) {
    if (!n || !KEBAB.test(n)) {
      console.error(`Nombre inválido «${n ?? ""}»: usa kebab-case en español (p. ej. agrupaciones-del-evento).`)
      process.exit(1)
    }
  }
}

function nuevoModulo(modulo) {
  exigirKebab(modulo)
  const base = `src/modules/${modulo}`
  escribir(
    `${base}/index.ts`,
    `/** API pública del módulo \`${modulo}\`. Desde fuera solo se importa este fichero. */\n\nexport const handlers${pascal(modulo)} = []\n`,
  )
  escribir(
    `${base}/rutas.ts`,
    `import type { Route } from "next"\n\n/** URLs del módulo. Las páginas viven en \`src/app/**\` y solo importan el index.ts. */\nexport const rutas${pascal(modulo)} = {\n  inicio: "/" as Route,\n}\n`,
  )
  escribir(
    `${base}/shared/api/keys.ts`,
    `export const RAIZ_${camel(modulo).toUpperCase()} = [${JSON.stringify(modulo)}] as const\n`,
  )
  console.log(
    `\nSiguiente: pnpm px new caso ${modulo} <caso>. Registra los handlers en src/app/_composicion/handlers.ts.`,
  )
}

function nuevoCaso(modulo, caso) {
  exigirKebab(modulo, caso)
  if (!existsSync(`src/modules/${modulo}`)) nuevoModulo(modulo)
  const b = `src/modules/${modulo}/${caso}`
  const P = pascal(caso)
  const c = camel(caso)
  escribir(
    `${b}/model/${caso}.test.ts`,
    `import { describe, expect, it } from "vitest"\nimport { validar${P} } from "./${caso}"\n\n// TDD: este test falla a propósito. Escribe la regla real del caso y luego la implementación.\ndescribe("validar${P}", () => {\n  it("describe aquí la primera regla de negocio", () => {\n    expect(validar${P}({ nombre: "Ejemplo" })).toEqual({ valido: true })\n  })\n})\n`,
  )
  escribir(
    `${b}/model/${caso}.ts`,
    `export interface ${P} {\n  nombre: string\n}\n\nexport function validar${P}(_entrada: ${P}): { valido: boolean } {\n  throw new Error("Sin implementar: escribe primero el test")\n}\n`,
  )
  escribir(
    `${b}/api/dto.ts`,
    `import { z } from "zod"\n\n/** Forma de PostgREST. Nunca sale de api/ ni de mocks/. */\nexport const ${c}FilaSchema = z.object({ id: z.string(), name: z.string() })\nexport type ${P}Fila = z.infer<typeof ${c}FilaSchema>\n`,
  )
  escribir(
    `${b}/api/mapper.test.ts`,
    `import { describe, expect, it } from "vitest"\nimport { a${P} } from "./mapper"\n\ndescribe("a${P}", () => {\n  it("traduce la fila al dominio", () => {\n    expect(a${P}({ id: "1", name: "Ejemplo" })).toEqual({ id: "1", nombre: "Ejemplo" })\n  })\n})\n`,
  )
  escribir(
    `${b}/api/mapper.ts`,
    `import type { ${P}Fila } from "./dto"\n\nexport function a${P}(_fila: ${P}Fila): { id: string; nombre: string } {\n  throw new Error("Sin implementar: escribe primero el test")\n}\n`,
  )
  escribir(
    `${b}/api/keys.ts`,
    `/** Única fuente de query keys de «${caso}». */\nexport const ${c}Keys = {\n  todo: [${JSON.stringify(modulo)}, ${JSON.stringify(caso)}] as const,\n  lista: () => [...${c}Keys.todo, "lista"] as const,\n}\n`,
  )
  escribir(
    `${b}/api/queries.ts`,
    `import { queryOptions } from "@tanstack/react-query"\nimport type { ClienteSupabase } from "@/platform/supabase"\nimport { ${c}FilaSchema } from "./dto"\nimport { ${c}Keys } from "./keys"\nimport { a${P} } from "./mapper"\n\nexport const ${c}Query = (cliente: ClienteSupabase) =>\n  queryOptions({\n    queryKey: ${c}Keys.lista(),\n    queryFn: async () => {\n      const { data, error } = await cliente.from("events").select("id,name")\n      if (error) throw error\n      return ${c}FilaSchema.array().parse(data).map(a${P})\n    },\n  })\n`,
  )
  escribir(
    `${b}/pages/${caso}-page.tsx`,
    `"use client"\n\nimport { useQuery } from "@tanstack/react-query"\nimport { supabaseNavegador } from "@/platform/supabase"\nimport { EncabezadoPagina } from "@/shared/components/encabezado-pagina"\nimport { Cargando, ErrorDeCarga } from "@/shared/components/estado-carga"\nimport { ${c}Query } from "../api/queries"\n\n/** Compone; no calcula. */\nexport function ${P}Page() {\n  const consulta = useQuery(${c}Query(supabaseNavegador()))\n  if (consulta.isPending) return <Cargando />\n  if (consulta.isError) return <ErrorDeCarga />\n  return <EncabezadoPagina titulo="${P}" />\n}\n`,
  )
  console.log(`\nTDD: corre \`pnpm test:related ${b}/model/${caso}.ts\` y míralo en ROJO antes de implementar.`)
  console.log(
    `Luego: ui/ (con test de Testing Library), hooks/ (test con MSW), mocks/ si hay RPC, story y e2e del flujo.`,
  )
}

function nuevaRpc(modulo, caso, funcion) {
  exigirKebab(modulo, caso)
  if (!/^[a-z_]+$/.test(funcion ?? "")) {
    console.error("La función va en snake_case, como en SQL (p. ej. submit_score).")
    process.exit(1)
  }
  const f = camel(funcion.replace(/_/g, "-"))
  const archivo = funcion.replace(/_/g, "-")
  const b = `src/modules/${modulo}/${caso}/mocks`
  escribir(
    `${b}/${archivo}.test.ts`,
    `import { beforeEach, describe, expect, it } from "vitest"\nimport { crearSemilla, type Datos } from "@/platform/backend-simulado"\nimport { ${f} } from "./${archivo}"\n\nlet d: Datos\nbeforeEach(() => {\n  d = crearSemilla()\n})\n\n// Mismos casos que supabase/tests/*.test.sql para ${funcion}.\ndescribe("${funcion} (simulado)", () => {\n  it("rechaza a un usuario anónimo con not_allowed", () => {\n    expect(() => ${f}(d, { tipo: "anonimo" }, {})).toThrow("not_allowed")\n  })\n})\n`,
  )
  escribir(
    `${b}/${archivo}.ts`,
    `import type { Actor, Datos } from "@/platform/backend-simulado"\n\n/** Réplica de \`public.${funcion}\`: misma validación, orden y códigos de error. */\nexport function ${f}(_d: Datos, _actor: Actor, _args: Record<string, unknown>): unknown {\n  throw new Error("Sin implementar: escribe primero el test")\n}\n`,
  )
  console.log(
    `\nRegistra el handler: http.post("*/rest/v1/rpc/${funcion}", …) en ${b}/handlers.ts y en el index.ts del módulo.`,
  )
}

function ficherosFuente(dir, salida = []) {
  for (const nombre of readdirSync(dir)) {
    const ruta = join(dir, nombre)
    if (statSync(ruta).isDirectory()) ficherosFuente(ruta, salida)
    else if (/\.(ts|tsx)$/.test(nombre)) salida.push(ruta)
  }
  return salida
}

function tamano() {
  const grandes = ficherosFuente("src")
    .filter((f) => !relative("src", f).startsWith(join("shared", "ui")))
    .map((f) => ({
      f,
      lineas: readFileSync(f, "utf8")
        .split("\n")
        .filter((l) => l.trim()).length,
    }))
    .filter(({ f, lineas }) => lineas > (/\.test\.tsx?$/.test(f) ? 400 : LIMITE_LINEAS))
  for (const { f, lineas } of grandes) console.error(`  ${f}: ${lineas} líneas`)
  if (grandes.length) {
    console.error(`\n${grandes.length} fichero(s) superan el límite. Parte por responsabilidad (model / ui / hooks).`)
    process.exit(1)
  }
  console.log(`Tamaño OK: ningún fichero supera ${LIMITE_LINEAS} líneas.`)
}

function correr(nombre, cmd) {
  const inicio = Date.now()
  const r = spawnSync(cmd, { shell: true, encoding: "utf8" })
  const ok = r.status === 0
  console.log(`${ok ? "✔" : "✘"} ${nombre} (${((Date.now() - inicio) / 1000).toFixed(1)} s)`)
  if (!ok) console.log(`${r.stdout ?? ""}${r.stderr ?? ""}`.split("\n").slice(-40).join("\n"))
  return ok
}

function check(rapido) {
  const pasos = [
    ["tipos", "pnpm typecheck"],
    ["lint", "pnpm lint"],
    ["límites", "pnpm limites"],
    ["tamaño", "node scripts/px.mjs tamano"],
    ["formato", "pnpm format:check"],
    [
      "tests",
      rapido
        ? "pnpm vitest related --run --project unit --project componentes $(git diff --name-only HEAD; git ls-files -o --exclude-standard src)"
        : "pnpm test",
    ],
  ]
  const resultados = pasos.map(([n, c]) => correr(n, c))
  process.exit(resultados.every(Boolean) ? 0 : 1)
}

switch (comando) {
  case "new": {
    const [tipo, ...resto] = args
    if (tipo === "modulo") nuevoModulo(resto[0])
    else if (tipo === "caso") nuevoCaso(resto[0], resto[1])
    else if (tipo === "rpc") nuevaRpc(resto[0], resto[1], resto[2])
    else console.log(ayuda)
    break
  }
  case "check":
    check(args.includes("--rapido"))
    break
  case "tamano":
    tamano()
    break
  case "demo": {
    const r = spawnSync("pnpm exec next dev", {
      shell: true,
      stdio: "inherit",
      env: { ...process.env, NEXT_PUBLIC_DEMO: "true" },
    })
    process.exit(r.status ?? 0)
  }
  default:
    console.log(ayuda)
}
