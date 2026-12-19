import { cn } from "@/shared/lib/utils"

const DESNIVEL = [0, -2, 1, -1, 2, 0, -2, 1, 0, -1, 2, -1, 1, 0, -2, 1, -1, 0]

/** Logotipo tipográfico: letras en Alegría con un leve desnivel que salta al pasar el cursor. */
export function Logotipo({ texto }: { texto: string }) {
  return (
    <span className="font-titulo inline-flex text-[0.95rem] whitespace-pre sm:text-lg">
      <span className="sr-only">{texto}</span>
      {[...texto].map((letra, i) => (
        <span
          key={i}
          aria-hidden
          className={cn("inline-block transition-transform duration-300 ease-out group-hover:-translate-y-1")}
          style={{ transform: `translateY(${DESNIVEL[i % DESNIVEL.length]! / 2}px)`, transitionDelay: `${i * 15}ms` }}
        >
          {letra}
        </span>
      ))}
    </span>
  )
}
