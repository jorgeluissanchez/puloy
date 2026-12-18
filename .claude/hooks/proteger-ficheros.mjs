#!/usr/bin/env node
// PreToolUse: bloquea ediciones a mano en ficheros generados o intocables.
let entrada = ""
process.stdin.on("data", (trozo) => (entrada += trozo))
process.stdin.on("end", () => {
  const ruta = (JSON.parse(entrada || "{}")?.tool_input?.file_path ?? "").replace(/\\/g, "/")
  const protegidos = [
    [/\/src\/shared\/ui\//, "src/shared/ui es de shadcn: usa `pnpm dlx shadcn@latest add <componente>`."],
    [/\/public\/mockServiceWorker\.js$/, "Lo genera `pnpm exec msw init public`."],
    [/\/next-env\.d\.ts$/, "Lo genera Next."],
    [/\/\.env(\.local)?$/, "No edites secretos; usa .env.example como guía."],
  ]
  const hallado = protegidos.find(([patron]) => patron.test(ruta))
  if (hallado) {
    process.stderr.write(`Bloqueado: ${hallado[1]}`)
    process.exit(2)
  }
})
