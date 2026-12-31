-- pgTAP: quien se registra no puede elegir su rol.
begin;
create extension if not exists pgtap with schema extensions;
select plan(3);

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-0000000000ff', 'intruso@example.com', '{"role":"admin","username":"intruso","full_name":"Intruso"}');

select is((select role from public.profiles where username = 'intruso'), 'juror'::public.user_role, 'pedir admin al registrarse da jurado');

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000ff","role":"authenticated"}', true);
select is(public.is_admin(), false, 'no queda como administrador');
update public.profiles set role = 'admin' where username = 'intruso';
reset role;
select is((select role from public.profiles where username = 'intruso'), 'juror'::public.user_role, 'tampoco puede cambiarse el rol después');

select * from finish();
rollback;
