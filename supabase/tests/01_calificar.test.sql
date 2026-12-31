-- pgTAP de submit_score / annul_score / get_ranking. Mismos casos que los tests del simulador (TypeScript).
begin;
create extension if not exists pgtap with schema extensions;
select plan(16);

-- Usuarios: admin, dos jurados asignados y uno sin asignar. Con nombres que no están en seed.sql, que se carga antes.
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'pgadmin@pgtap.local', '{"username":"pgadmin","full_name":"Admin"}'),
  ('00000000-0000-0000-0000-000000000001', 'pgjperez@pgtap.local', '{"username":"pgjperez","full_name":"J Pérez"}'),
  ('00000000-0000-0000-0000-000000000002', 'pgmgomez@pgtap.local', '{"username":"pgmgomez","full_name":"M Gómez"}'),
  ('00000000-0000-0000-0000-000000000003', 'pglruiz@pgtap.local', '{"username":"pglruiz","full_name":"L Ruiz"}');
update public.profiles set role = 'admin' where username = 'pgadmin';

insert into public.events (id, name, starts_on, ends_on, venue, scoring_enabled)
values ('10000000-0000-0000-0000-000000000000', 'Prueba', '2027-02-05', '2027-02-06', 'Sede', true);
insert into public.categories (id, event_id, name) values ('20000000-0000-0000-0000-000000000000', '10000000-0000-0000-0000-000000000000', 'Salsa');
insert into public.groups (id, event_id, category_id, name, performance_order, performance_night) values
  ('30000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000000', '20000000-0000-0000-0000-000000000000', 'A', 1, '2027-02-05'),
  ('30000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000000', '20000000-0000-0000-0000-000000000000', 'B', 2, '2027-02-06');
insert into public.event_jurors (event_id, juror_id) values
  ('10000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000002');

create temp table notas as select jsonb_object_agg(id::text, 9) as todo9, jsonb_object_agg(id::text, 10) as fuera from public.criteria;
grant select on notas to authenticated;

-- Como jurado 1
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000001","role":"authenticated"}', true);

select throws_ok($$ select public.submit_score('30000000-0000-0000-0000-000000000001', (select fuera from notas)) $$, 'invalid_values');
select throws_ok($$ select public.submit_score('30000000-0000-0000-0000-000000000001', (select todo9 from notas), true, ' ') $$, 'penalty_reason_required');
select lives_ok($$ select public.submit_score('30000000-0000-0000-0000-000000000001', (select todo9 from notas)) $$, 'envía');
select is((select weighted_total from public.scores where juror_id = auth.uid()), 100.00::numeric, 'total 100');
select throws_ok($$ select public.submit_score('30000000-0000-0000-0000-000000000001', (select todo9 from notas)) $$, 'already_scored');
update public.scores set weighted_total = 1;
select is((select weighted_total from public.scores where juror_id = auth.uid()), 100.00::numeric, 'un jurado no puede cambiar su total');
select throws_ok($$ select * from public.get_ranking('10000000-0000-0000-0000-000000000000') $$, 'ranking_not_published');
select throws_ok($$ select public.annul_score((select id from public.scores limit 1), 'x') $$, 'not_allowed');

-- Jurado no asignado
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000003","role":"authenticated"}', true);
select throws_ok($$ select public.submit_score('30000000-0000-0000-0000-000000000001', (select todo9 from notas)) $$, 'not_assigned');

-- Jurado 2 empata con el 1 en la agrupación A
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000002","role":"authenticated"}', true);
select lives_ok($$ select public.submit_score('30000000-0000-0000-0000-000000000001', (select todo9 from notas)) $$, 'jurado 2 envía');
select lives_ok($$ select public.submit_score('30000000-0000-0000-0000-000000000002', (select todo9 from notas)) $$, 'jurado 2 envía B');

-- Admin
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}', true);
select throws_ok($$ select public.annul_score((select id from public.scores limit 1), '  ') $$, 'annulment_reason_required');
select is((select count(*)::int from public.get_ranking('10000000-0000-0000-0000-000000000000') where "position" = 1), 2, 'empate: dos en el puesto 1');
select lives_ok($$ select public.annul_score((select id from public.scores where group_id = '30000000-0000-0000-0000-000000000002'), 'error de carga') $$, 'anula');
select throws_ok($$ select public.annul_score((select id from public.scores where group_id = '30000000-0000-0000-0000-000000000002'), 'otra') $$, 'score_not_active');
select throws_ok($$ delete from public.event_jurors where juror_id = '00000000-0000-0000-0000-000000000001' $$, 'juror_has_scores');

select * from finish();
rollback;
