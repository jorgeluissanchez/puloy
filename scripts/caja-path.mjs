/** Caja de un atributo `d` (comandos absolutos y relativos; arcos por sus extremos). */
export function cajaDePath(d) {
  const fichas = d.match(/[MLHVCSQTAZmlhvcsqtaz]|-?\d*\.?\d+(?:e-?\d+)?/g) ?? []
  const aridad = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 }
  let x = 0
  let y = 0
  let inicioX = 0
  let inicioY = 0
  let cmd = "M"
  let buf = []
  let x0 = Infinity
  let y0 = Infinity
  let x1 = -Infinity
  let y1 = -Infinity
  const marca = (px, py) => {
    x0 = Math.min(x0, px)
    x1 = Math.max(x1, px)
    y0 = Math.min(y0, py)
    y1 = Math.max(y1, py)
  }
  for (const f of fichas) {
    if (/[a-zA-Z]/.test(f)) {
      cmd = f
      buf = []
      if (cmd === "Z" || cmd === "z") {
        x = inicioX
        y = inicioY
      }
      continue
    }
    buf.push(Number(f))
    const C = cmd.toUpperCase()
    const rel = cmd !== C
    if (buf.length < aridad[C]) continue
    const b = buf
    buf = []
    const bx = rel ? x : 0
    const by = rel ? y : 0
    if (C === "H") x = bx + b[0]
    else if (C === "V") y = by + b[0]
    else {
      for (let i = 0; i + 1 < b.length; i += 2) if (C !== "A" || i >= 5) marca(bx + b[i], by + b[i + 1])
      const fin = C === "A" ? [b[5], b[6]] : b.slice(-2)
      x = bx + fin[0]
      y = by + fin[1]
    }
    marca(x, y)
    if (C === "M") {
      inicioX = x
      inicioY = y
      cmd = rel ? "l" : "L"
    }
  }
  return { x0, y0, x1, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 }
}
