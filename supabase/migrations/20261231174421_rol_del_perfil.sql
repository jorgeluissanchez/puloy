-- El rol del perfil no se lee de raw_user_meta_data: ese dato lo escribe quien se registra y podía decir «admin».
-- Toda cuenta nace como jurado. Un administrador se nombra aparte, con acceso a la base:
--   update public.profiles set role = 'admin' where username = '<usuario>';
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, role, username, full_name)
  values (
    new.id,
    'juror',
    coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  );
  return new;
end $$;

revoke all on function public.handle_new_user() from public, anon, authenticated;
