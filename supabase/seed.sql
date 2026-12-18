-- Datos FICTICIOS para Supabase local (`supabase db reset`). Mismas cuentas que el modo demo (README).
-- Contraseñas de ejemplo: nunca usarlas en un proyecto real.
insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
select '00000000-0000-0000-0000-000000000000', u.id::uuid, 'authenticated', 'authenticated', u.usuario || '@jurados.local',
       crypt(u.clave, gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}',
       jsonb_build_object('role', u.rol, 'username', u.usuario, 'full_name', u.nombre), now(), now()
from (values
  ('a0000000-0000-0000-0000-000000000000', 'admin', 'Admin2027!', 'admin', 'Administración del concurso'),
  ('a0000000-0000-0000-0000-000000000001', 'atorres', 'Jurado2027!', 'juror', 'Ana Lucía Torres'),
  ('a0000000-0000-0000-0000-000000000002', 'cmendoza', 'Jurado2027!', 'juror', 'Carlos Mendoza'),
  ('a0000000-0000-0000-0000-000000000003', 'dospina', 'Jurado2027!', 'juror', 'Diana Ospina'),
  ('a0000000-0000-0000-0000-000000000004', 'evargas', 'Jurado2027!', 'juror', 'Eduardo Vargas'),
  ('a0000000-0000-0000-0000-000000000005', 'frios', 'Jurado2027!', 'juror', 'Fernanda Ríos')
) as u(id, usuario, clave, rol, nombre);

insert into auth.identities (id, user_id, provider_id, identity_data, provider, created_at, updated_at)
select gen_random_uuid(), id, id::text, jsonb_build_object('sub', id::text, 'email', email), 'email', now(), now() from auth.users;

insert into public.events (id, name, starts_on, ends_on, venue, description, scoring_enabled)
values ('e0000000-0000-0000-0000-000000002027', 'Noche de Orquestas 2027', '2027-02-05', '2027-02-06',
        'Estadio Romelio Martínez, Barranquilla', 'Concurso de orquestas del Carnaval de Barranquilla 2027.', true);

insert into public.categories (id, event_id, name, description, sort_order) values
  ('c0000000-0000-0000-0000-000000000001', 'e0000000-0000-0000-0000-000000002027', 'Tropical–Folclórica', 'Ritmos tropicales y folclóricos del Caribe.', 1),
  ('c0000000-0000-0000-0000-000000000002', 'e0000000-0000-0000-0000-000000002027', 'Vallenata', 'Acordeón, caja y guacharaca.', 2),
  ('c0000000-0000-0000-0000-000000000003', 'e0000000-0000-0000-0000-000000002027', 'Salsa', 'Salsa brava, romántica y de orquesta.', 3),
  ('c0000000-0000-0000-0000-000000000004', 'e0000000-0000-0000-0000-000000002027', 'Merengue', 'Merengue de orquesta.', 4),
  ('c0000000-0000-0000-0000-000000000005', 'e0000000-0000-0000-0000-000000002027', 'Urbano–Caribeño', 'Fusiones urbanas con raíz caribeña.', 5);

insert into public.groups (event_id, category_id, name, performance_order, performance_night, members_count)
select 'e0000000-0000-0000-0000-000000002027',
       ('c0000000-0000-0000-0000-00000000000' || (array[3,1,2,4,5])[((n - 1) % 5) + 1])::uuid,
       nombre, n, case when n <= 10 then date '2027-02-05' else date '2027-02-06' end, 12 + (n % 9)
from unnest(array[
  'Orquesta Brisa del Magdalena', 'Los Herederos del Son', 'Conjunto Acordeón de Oro', 'Merengue Express', 'La Tribu Urbana',
  'Sonora La Arenosa', 'Salsa Brava Orquesta', 'Vallenato Sabanero', 'Combo Caribe Mar', 'Banda Calle 72',
  'Tumbao Barranquillero', 'Grupo Raíces del Río', 'Los Juglares del Valle', 'Orquesta Puerto Colombia', 'Flow Costeño',
  'La Cumbiamba Mayor', 'Son de la Ciénaga', 'Parranda del Atlántico', 'Güira y Tambora', 'Ritmo Malecón'
]) with ordinality as t(nombre, n);

insert into public.event_jurors (event_id, juror_id)
select 'e0000000-0000-0000-0000-000000002027', id from public.profiles where role = 'juror';
