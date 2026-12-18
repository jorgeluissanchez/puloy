#!/usr/bin/env node
// commit-msg: exige `type(scope): descripción`.
import { readFileSync } from "node:fs"

const primera = readFileSync(process.argv[2] ?? "", "utf8").split("\n")[0] ?? ""
const valido = /^(feat|fix|docs|style|refactor|test|chore|ci|perf|build)(\([a-z0-9-]+\))?: .+/.test(primera)
if (!valido) {
  console.error("Usa el formato: type(scope): descripción (p. ej. feat(evaluacion): calificar desde el celular)")
  process.exit(1)
}
