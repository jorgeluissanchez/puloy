# 0005 · Reglas en la base (RLS + RPC) y códigos de error

**Contexto.** El fallo del jurado es único, inmodificable e inapelable y lo certifica un auditor. No puede depender de que el front valide bien.

**Decisión.** Las reglas críticas viven en SQL: `submit_score` y `annul_score` (security definer), triggers de inmutabilidad, índice único parcial (una calificación vigente por jurado y agrupación), RLS por rol. Cada regla lanza un **código** (`already_scored`, `scoring_disabled`…) que el front traduce en un solo mapa (`platform/supabase/errores.ts`). El front valida también (mejor experiencia), pero la base decide.

**Consecuencias.** El historial de anulaciones se conserva (no hay borrado). Un código nuevo exige migración + pgTAP + réplica + mensaje.

**Evita** reglas de negocio repartidas entre componentes.
