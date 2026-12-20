import type { SupabaseClient } from "@supabase/supabase-js"

/**
 * Tipos de la base. Escritos a mano a partir de `supabase/migrations/20261215170000_initial_schema.sql`.
 * Cuando haya Supabase local: `pnpm exec supabase gen types typescript --local > este fichero`.
 */
type Marca = string

export type RolPerfil = "admin" | "juror"

export interface Database {
  public: {
    Tables: {
      profiles: Tabla<{ id: string; role: RolPerfil; username: string; full_name: string; created_at: Marca }>
      events: Tabla<{
        id: string
        name: string
        starts_on: string
        ends_on: string
        venue: string
        description: string | null
        image_path: string | null
        scoring_enabled: boolean
        ranking_published: boolean
        created_at: Marca
        updated_at: Marca
      }>
      categories: Tabla<{ id: string; event_id: string; name: string; description: string | null; sort_order: number }>
      groups: Tabla<{
        id: string
        event_id: string
        category_id: string
        name: string
        performance_order: number
        performance_night: string
        members_count: number | null
        disqualified_at: Marca | null
        disqualification_reason: string | null
        created_at: Marca
      }>
      group_contacts: Tabla<{ group_id: string; rep_name: string; rep_email: string | null; rep_phone: string | null }>
      event_jurors: Tabla<{ event_id: string; juror_id: string; assigned_at: Marca }>
      criteria: Tabla<{ id: string; name: string; description: string; weight: number; sort_order: number }>
      scores: Tabla<{
        id: string
        group_id: string
        juror_id: string
        weighted_total: number
        penalized: boolean
        penalty_reason: string | null
        submitted_at: Marca
        annulled_at: Marca | null
        annulled_by: string | null
        annulment_reason: string | null
      }>
      score_items: Tabla<{ score_id: string; criterion_id: string; value: number }>
    }
    Views: Record<string, never>
    Functions: {
      submit_score: {
        Args: {
          p_group_id: string
          p_values: Record<string, number>
          p_penalized: boolean
          p_penalty_reason: string | null
        }
        Returns: string
      }
      annul_score: { Args: { p_score_id: string; p_reason: string }; Returns: undefined }
      get_ranking: {
        Args: { p_event_id: string }
        Returns: Array<{
          category_id: string
          category_name: string
          category_order: number
          group_id: string
          group_name: string
          average: number | null
          jurors_count: number | null
          position: number | null
          is_tie: boolean
        }>
      }
      get_report_data: { Args: { p_event_id: string }; Returns: unknown }
    }
    Enums: { user_role: RolPerfil }
    CompositeTypes: Record<string, never>
  }
}

interface Tabla<Fila> {
  Row: Fila
  Insert: Partial<Fila>
  Update: Partial<Fila>
  Relationships: []
}

/** Cliente tipado de Supabase. Solo existe en el servidor (route handlers de /api y el proxy). */
export type ClienteSupabase = SupabaseClient<Database>
