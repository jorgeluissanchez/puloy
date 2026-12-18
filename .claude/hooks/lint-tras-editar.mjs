#!/usr/bin/env node
// PostToolUse: oxlint del fichero editado. Devuelve el error a Claude (exit 2) para que lo corrija en el acto.
import { spawnSync } from "node:child_process"

let entrada = ""
process.stdin.on("data", (trozo) => (entrada += trozo))
process.stdin.on("end", () => {
  const ruta = JSON.parse(entrada || "{}")?.tool_input?.file_path ?? ""
  if (!/\.(ts|tsx)$/.test(ruta) || ruta.includes("node_modules")) process.exit(0)
  const r = spawnSync("pnpm", ["exec", "oxlint", "--deny-warnings", ruta], { shell: true, encoding: "utf8" })
  if (r.status !== 0) {
    process.stderr.write(`oxlint encontró problemas en ${ruta}:\n${r.stdout}${r.stderr}`)
    process.exit(2)
  }
})
