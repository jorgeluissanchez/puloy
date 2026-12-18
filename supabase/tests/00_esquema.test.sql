-- pgTAP: `pnpm exec supabase test db` (requiere Docker y `supabase start`).
begin;
create extension if not exists pgtap with schema extensions;
select plan(9);

select has_table('public', 'events', 'existe events');
select has_table('public', 'scores', 'existe scores');
select col_type_is('public', 'scores', 'weighted_total', 'numeric(6,2)', 'total con 2 decimales');
select is((select sum(weight) from public.criteria), 100.00::numeric, 'los pesos suman 100');
select is((select count(*)::int from public.criteria), 5, 'cinco criterios');
select has_function('public', 'submit_score', array['uuid', 'jsonb', 'boolean', 'text']);
select has_function('public', 'annul_score', array['uuid', 'text']);
select has_function('public', 'get_ranking', array['uuid']);
select tables_are('public', array['profiles','events','categories','groups','group_contacts','event_jurors','criteria','scores','score_items']);

select * from finish();
rollback;
