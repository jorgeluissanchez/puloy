import type { Datos, Fila } from "./tipos"

/**
 * Datos FICTICIOS para el modo demo y los tests. Ninguna persona ni agrupación es real.
 * Cuentas documentadas en el README (contraseñas solo válidas contra este simulador).
 */
export const EVENTO_DEMO = "e-2027"
export const ADMIN_DEMO = "00000000-0000-4000-8000-000000000000"
export const CONTRASENA_ADMIN_DEMO = "Admin2027!"
export const CONTRASENA_JURADO_DEMO = "Jurado2027!"
export const DOMINIO_INTERNO = "jurados.local"

const T0 = "2026-12-01T12:00:00.000Z"

const jurados = [
  ["00000000-0000-4000-8000-000000000001", "atorres", "Ana Lucía Torres"],
  ["00000000-0000-4000-8000-000000000002", "cmendoza", "Carlos Mendoza"],
  ["00000000-0000-4000-8000-000000000003", "dospina", "Diana Ospina"],
  ["00000000-0000-4000-8000-000000000004", "evargas", "Eduardo Vargas"],
  ["00000000-0000-4000-8000-000000000005", "frios", "Fernanda Ríos"],
] as const

export const JURADO_DEMO = jurados[0][0]

const categorias: Array<[string, string, string]> = [
  ["cat-tropical", "Tropical–Folclórica", "Ritmos tropicales y folclóricos del Caribe."],
  ["cat-vallenata", "Vallenata", "Acordeón, caja y guacharaca."],
  ["cat-salsa", "Salsa", "Salsa brava, romántica y de orquesta."],
  ["cat-merengue", "Merengue", "Merengue de orquesta."],
  ["cat-urbano", "Urbano–Caribeño", "Fusiones urbanas con raíz caribeña."],
]

const agrupaciones: Array<[string, string]> = [
  ["Orquesta Brisa del Magdalena", "cat-salsa"],
  ["Los Herederos del Son", "cat-tropical"],
  ["Conjunto Acordeón de Oro", "cat-vallenata"],
  ["Merengue Express", "cat-merengue"],
  ["La Tribu Urbana", "cat-urbano"],
  ["Sonora La Arenosa", "cat-tropical"],
  ["Salsa Brava Orquesta", "cat-salsa"],
  ["Vallenato Sabanero", "cat-vallenata"],
  ["Combo Caribe Mar", "cat-merengue"],
  ["Banda Calle 72", "cat-urbano"],
  ["Tumbao Barranquillero", "cat-salsa"],
  ["Grupo Raíces del Río", "cat-tropical"],
  ["Los Juglares del Valle", "cat-vallenata"],
  ["Orquesta Puerto Colombia", "cat-merengue"],
  ["Flow Costeño", "cat-urbano"],
  ["La Cumbiamba Mayor", "cat-tropical"],
  ["Son de la Ciénaga", "cat-salsa"],
  ["Parranda del Atlántico", "cat-vallenata"],
  ["Güira y Tambora", "cat-merengue"],
  ["Ritmo Malecón", "cat-urbano"],
]

const criterios: Array<[string, string, number, string]> = [
  [
    "crit-acoplamiento",
    "Acoplamiento y ejecución musical",
    25,
    "Interpretación coordinada, ordenada y conjunta; dominio del instrumento y sentimiento del género.",
  ],
  [
    "crit-vocal",
    "Destreza vocal",
    25,
    "Afinación, calidad, expresión y manejo de voces; autenticidad de intérpretes y coros.",
  ],
  [
    "crit-originalidad",
    "Originalidad y creatividad",
    20,
    "Creatividad de los arreglos y elementos de identidad propios.",
  ],
  [
    "crit-escena",
    "Puesta en escena",
    15,
    "Espectáculo, expresión corporal, presencia, conexión, vestuario y elementos.",
  ],
  ["crit-publico", "Aceptación del público", 15, "Conexión, entusiasmo y respuesta del público."],
]

const idGrupo = (i: number) => `g-${String(i + 1).padStart(2, "0")}`

/** Calificaciones de ejemplo: [jurado, nº de agrupación, notas, motivo de anulación]. */
const calificacionesSemilla: Array<[string, number, number[], string?]> = [
  ["00000000-0000-4000-8000-000000000002", 0, [8, 8, 7, 8, 9]],
  ["00000000-0000-4000-8000-000000000003", 0, [7, 8, 8, 7, 8]],
  ["00000000-0000-4000-8000-000000000002", 6, [8, 8, 7, 8, 9]],
  ["00000000-0000-4000-8000-000000000003", 6, [7, 8, 8, 7, 8]],
  ["00000000-0000-4000-8000-000000000002", 1, [6, 7, 6, 7, 6]],
  ["00000000-0000-4000-8000-000000000002", 2, [9, 8, 8, 9, 9]],
  ["00000000-0000-4000-8000-000000000001", 3, [5, 5, 5, 5, 5], "Calificó la agrupación equivocada"],
]

export function totalPonderado(notas: readonly number[]): number {
  const suma = criterios.reduce((t, [, , peso], i) => t + (notas[i] ?? 0) * peso, 0)
  return Math.round((suma / 9 + Number.EPSILON) * 100) / 100
}

export function crearSemilla(): Datos {
  const scores: Fila<"scores">[] = []
  const items: Fila<"score_items">[] = []
  calificacionesSemilla.forEach(([juror, grupo, notas, anulacion], i) => {
    const id = `s-${i + 1}`
    scores.push({
      id,
      group_id: idGrupo(grupo),
      juror_id: juror,
      weighted_total: totalPonderado(notas),
      penalized: false,
      penalty_reason: null,
      submitted_at: `2027-02-05T2${i % 4}:00:00.000Z`,
      annulled_at: anulacion ? "2027-02-05T23:30:00.000Z" : null,
      annulled_by: anulacion ? ADMIN_DEMO : null,
      annulment_reason: anulacion ?? null,
    })
    criterios.forEach(([criterion_id], j) => items.push({ score_id: id, criterion_id, value: notas[j] ?? 0 }))
  })

  return {
    usuarios: [
      { id: ADMIN_DEMO, email: `admin@${DOMINIO_INTERNO}`, password: CONTRASENA_ADMIN_DEMO },
      ...jurados.map(([id, usuario]) => ({
        id,
        email: `${usuario}@${DOMINIO_INTERNO}`,
        password: CONTRASENA_JURADO_DEMO,
      })),
    ],
    profiles: [
      { id: ADMIN_DEMO, role: "admin", username: "admin", full_name: "Administración del concurso", created_at: T0 },
      ...jurados.map(([id, username, full_name]) => ({
        id,
        role: "juror" as const,
        username,
        full_name,
        created_at: T0,
      })),
    ],
    events: [
      {
        id: EVENTO_DEMO,
        name: "Noche de Orquestas 2027",
        starts_on: "2027-02-05",
        ends_on: "2027-02-06",
        venue: "Estadio Romelio Martínez, Barranquilla",
        description: "Concurso de orquestas del Carnaval de Barranquilla 2027.",
        image_path: null,
        scoring_enabled: true,
        ranking_published: false,
        created_at: T0,
        updated_at: T0,
      },
    ],
    categories: categorias.map(([id, name, description], i) => ({
      id,
      event_id: EVENTO_DEMO,
      name,
      description,
      sort_order: i + 1,
    })),
    groups: agrupaciones.map(([name, category_id], i) => ({
      id: idGrupo(i),
      event_id: EVENTO_DEMO,
      category_id,
      name,
      performance_order: i + 1,
      performance_night: i < 10 ? "2027-02-05" : "2027-02-06",
      members_count: 12 + (i % 9),
      disqualified_at: i === 8 ? "2027-02-05T23:00:00.000Z" : null,
      disqualification_reason: i === 8 ? "Excedió los 15 minutos de presentación" : null,
      created_at: T0,
    })),
    group_contacts: agrupaciones.slice(0, 5).map((_, i) => ({
      group_id: idGrupo(i),
      rep_name: `Representante ${i + 1}`,
      rep_email: `representante${i + 1}@ejemplo.test`,
      rep_phone: `300000000${i}`,
    })),
    event_jurors: jurados.map(([juror_id]) => ({ event_id: EVENTO_DEMO, juror_id, assigned_at: T0 })),
    criteria: criterios.map(([id, name, weight, description], i) => ({
      id,
      name,
      weight,
      description,
      sort_order: i + 1,
    })),
    scores,
    score_items: items,
  }
}
