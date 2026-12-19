/** Mariposa amarilla que cruza la página muy de vez en cuando. Decorativa; no intercepta toques. */
export function Mariposa() {
  return (
    <div aria-hidden className="animate-vuelo pointer-events-none fixed top-0 left-0 z-30 opacity-0">
      <svg viewBox="0 0 40 30" className="size-7">
        <g className="animate-aleteo" style={{ transformOrigin: "20px 15px", transformBox: "view-box" }}>
          <path d="M20 15 C12 2 2 4 4 12 C5 17 12 17 20 15 Z" fill="#F7C800" />
          <path d="M20 15 C28 2 38 4 36 12 C35 17 28 17 20 15 Z" fill="#F7C800" />
          <path d="M20 15 C14 20 8 26 12 27 C16 28 19 22 20 15 Z" fill="#E0B400" />
          <path d="M20 15 C26 20 32 26 28 27 C24 28 21 22 20 15 Z" fill="#E0B400" />
        </g>
        <path d="M20 9 V22" stroke="#102335" strokeWidth={1.6} strokeLinecap="round" />
      </svg>
    </div>
  )
}
