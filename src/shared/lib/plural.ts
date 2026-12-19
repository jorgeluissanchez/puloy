/** «1 calificación», «3 calificaciones». */
export const plural = (n: number, singular: string, varios = `${singular}s`) => `${n} ${n === 1 ? singular : varios}`
