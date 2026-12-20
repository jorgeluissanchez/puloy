-- Puloy · Noche de Orquestas 2027 · esquema inicial (spec v1.1 + propuesta RF-03)
-- Errores de negocio: `raise exception '<codigo>'` (el front los traduce en platform/supabase/errores.ts).

create extension if not exists pgcrypto;

-- ───────────── Tipos y perfiles ─────────────
create type public.user_role as enum ('admin', 'juror');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.user_role not null,
  username text not null unique check (username ~ '^[a-z0-9]+$'),
  full_name text not null,
  created_at timestamptz not null default now()
);

-- Perfil creado desde user_metadata al crear la cuenta (solo la crea la Server Action con la clave de servicio).
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, role, username, full_name)
  values (
    new.id,
    coalesce((new.raw_user_meta_data ->> 'role')::public.user_role, 'juror'),
    coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  );
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

create function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
$$;

-- ───────────── Eventos y categorías ─────────────
create table public.events (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  starts_on date not null,
  ends_on date not null,
  venue text not null,
  description text,
  image_path text,
  scoring_enabled boolean not null default false,
  ranking_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint events_dates_check check (ends_on >= starts_on),
  constraint events_description_length check (description is null or char_length(description) <= 150)
);

create function public.touch_updated_at() returns trigger language plpgsql set search_path = public as $$
begin new.updated_at := now(); return new; end $$;
create trigger events_touch before update on public.events for each row execute function public.touch_updated_at();

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete restrict,
  name text not null check (length(trim(name)) > 0),
  description text,
  sort_order integer not null default 0,
  constraint categories_event_id_name_key unique (event_id, name),
  constraint categories_id_event_key unique (id, event_id)
);

-- ───────────── Agrupaciones ─────────────
create table public.groups (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete restrict,
  category_id uuid not null,
  name text not null check (length(trim(name)) > 0),
  performance_order integer not null check (performance_order > 0),
  performance_night date not null,
  members_count integer check (members_count is null or members_count > 0),
  disqualified_at timestamptz,
  disqualification_reason text,
  created_at timestamptz not null default now(),
  constraint groups_category_event_fkey foreign key (category_id, event_id) references public.categories (id, event_id) on delete restrict,
  constraint groups_category_id_fkey foreign key (category_id) references public.categories (id) on delete restrict,
  constraint groups_event_id_performance_order_key unique (event_id, performance_order),
  constraint groups_disqualification_check check ((disqualified_at is null) = (disqualification_reason is null))
);

create index groups_event_night_order_idx on public.groups (event_id, performance_night, performance_order);

create table public.group_contacts (
  group_id uuid primary key references public.groups (id) on delete cascade,
  rep_name text not null,
  rep_email text,
  rep_phone text
);

-- ───────────── Jurados por evento ─────────────
create table public.event_jurors (
  event_id uuid not null references public.events (id) on delete restrict,
  juror_id uuid not null references public.profiles (id) on delete restrict,
  assigned_at timestamptz not null default now(),
  primary key (event_id, juror_id)
);

-- ───────────── Criterios (precargados, solo lectura) ─────────────
create table public.criteria (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text not null,
  weight numeric(5, 2) not null check (weight > 0),
  sort_order integer not null
);

insert into public.criteria (name, description, weight, sort_order) values
  ('Acoplamiento y ejecución musical', 'Interpretación coordinada, ordenada y conjunta; dominio del instrumento y sentimiento del género.', 25, 1),
  ('Destreza vocal', 'Afinación, calidad, expresión y manejo de voces; autenticidad de intérpretes y coros.', 25, 2),
  ('Originalidad y creatividad', 'Creatividad de los arreglos y elementos de identidad propios.', 20, 3),
  ('Puesta en escena', 'Espectáculo, expresión corporal, presencia, conexión, vestuario y elementos.', 15, 4),
  ('Aceptación del público', 'Conexión, entusiasmo y respuesta del público.', 15, 5);

-- ───────────── Calificaciones ─────────────
create table public.scores (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups (id) on delete restrict,
  juror_id uuid not null references public.profiles (id) on delete restrict,
  weighted_total numeric(6, 2) not null check (weighted_total between 0 and 100),
  penalized boolean not null default false,
  penalty_reason text,
  submitted_at timestamptz not null default now(),
  annulled_at timestamptz,
  annulled_by uuid references public.profiles (id),
  annulment_reason text,
  constraint scores_penalty_check check (not penalized or length(trim(coalesce(penalty_reason, ''))) > 0),
  constraint scores_annulment_check check (
    (annulled_at is null and annulled_by is null and annulment_reason is null)
    or (annulled_at is not null and annulled_by is not null and length(trim(coalesce(annulment_reason, ''))) > 0)
  )
);

create unique index scores_one_active_per_juror_idx on public.scores (group_id, juror_id) where annulled_at is null;

create table public.score_items (
  score_id uuid not null references public.scores (id) on delete restrict,
  criterion_id uuid not null references public.criteria (id) on delete restrict,
  value smallint not null check (value between 0 and 9),
  primary key (score_id, criterion_id)
);

-- ───────────── Reglas en triggers ─────────────
create function public.groups_guard() returns trigger
language plpgsql set search_path = public as $$
declare ev public.events;
begin
  if tg_op = 'UPDATE' then
    if new.event_id <> old.event_id then raise exception 'group_event_immutable'; end if;
    if new.category_id <> old.category_id and exists (select 1 from public.scores where group_id = old.id) then
      raise exception 'group_category_locked';
    end if;
  end if;
  select * into ev from public.events where id = new.event_id;
  if new.performance_night < ev.starts_on or new.performance_night > ev.ends_on then
    raise exception 'invalid_performance_night';
  end if;
  return new;
end $$;

create trigger groups_guard before insert or update on public.groups
for each row execute function public.groups_guard();

create function public.event_jurors_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    if not exists (select 1 from public.profiles where id = new.juror_id and role = 'juror') then
      raise exception 'not_a_juror';
    end if;
    return new;
  end if;
  if exists (
    select 1 from public.scores s join public.groups g on g.id = s.group_id
    where s.juror_id = old.juror_id and g.event_id = old.event_id
  ) then
    raise exception 'juror_has_scores';
  end if;
  return old;
end $$;

create trigger event_jurors_guard before insert or delete on public.event_jurors
for each row execute function public.event_jurors_guard();

-- Lo enviado no se edita: solo annul_score puede tocar una calificación, y una sola vez.
create function public.scores_immutable() returns trigger
language plpgsql set search_path = public as $$
begin
  if current_setting('puloy.annulling', true) is distinct from 'on' then raise exception 'not_allowed'; end if;
  if old.annulled_at is not null then raise exception 'score_not_active'; end if;
  if (new.group_id, new.juror_id, new.weighted_total, new.penalized, new.penalty_reason, new.submitted_at)
     is distinct from (old.group_id, old.juror_id, old.weighted_total, old.penalized, old.penalty_reason, old.submitted_at) then
    raise exception 'not_allowed';
  end if;
  return new;
end $$;

create trigger scores_immutable before update on public.scores
for each row execute function public.scores_immutable();

create function public.forbid_change() returns trigger language plpgsql set search_path = public as $$
begin raise exception 'not_allowed'; end $$;

create trigger score_items_immutable before update or delete on public.score_items
for each row execute function public.forbid_change();
create trigger events_no_delete before delete on public.events
for each row execute function public.forbid_change();

-- ───────────── Funciones (RPC) ─────────────
create function public.submit_score(
  p_group_id uuid,
  p_values jsonb,
  p_penalized boolean default false,
  p_penalty_reason text default null
) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  g public.groups;
  ev public.events;
  total numeric;
  new_id uuid;
  n_criteria integer;
begin
  if not exists (select 1 from public.profiles where id = me and role = 'juror') then raise exception 'not_allowed'; end if;
  select * into g from public.groups where id = p_group_id;
  if not found or not exists (select 1 from public.event_jurors where event_id = g.event_id and juror_id = me) then
    raise exception 'not_assigned';
  end if;
  select * into ev from public.events where id = g.event_id;
  if not ev.scoring_enabled then raise exception 'scoring_disabled'; end if;
  if g.disqualified_at is not null then raise exception 'group_disqualified'; end if;
  if exists (select 1 from public.scores where group_id = g.id and juror_id = me and annulled_at is null) then
    raise exception 'already_scored';
  end if;

  select count(*) into n_criteria from public.criteria;
  if p_values is null or jsonb_typeof(p_values) <> 'object'
     or (select count(*) from jsonb_object_keys(p_values)) <> n_criteria
     or exists (
       select 1 from public.criteria c
       where not (p_values ? c.id::text)
          or jsonb_typeof(p_values -> c.id::text) <> 'number'
          or (p_values ->> c.id::text) !~ '^[0-9]$'
     ) then
    raise exception 'invalid_values';
  end if;
  if coalesce(p_penalized, false) and length(trim(coalesce(p_penalty_reason, ''))) = 0 then
    raise exception 'penalty_reason_required';
  end if;

  select round(sum((p_values ->> c.id::text)::numeric * c.weight) / 9, 2) into total from public.criteria c;

  insert into public.scores (group_id, juror_id, weighted_total, penalized, penalty_reason)
  values (g.id, me, total, coalesce(p_penalized, false), case when p_penalized then trim(p_penalty_reason) end)
  returning id into new_id;

  insert into public.score_items (score_id, criterion_id, value)
  select new_id, c.id, (p_values ->> c.id::text)::smallint from public.criteria c;

  return new_id;
end $$;

create function public.annul_score(p_score_id uuid, p_reason text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not_allowed'; end if;
  if length(trim(coalesce(p_reason, ''))) = 0 then raise exception 'annulment_reason_required'; end if;
  if not exists (select 1 from public.scores where id = p_score_id and annulled_at is null) then
    raise exception 'score_not_active';
  end if;
  perform set_config('puloy.annulling', 'on', true);
  update public.scores set annulled_at = now(), annulled_by = auth.uid(), annulment_reason = trim(p_reason)
  where id = p_score_id;
  perform set_config('puloy.annulling', 'off', true);
end $$;

-- Ranking por categoría (ambas noches): promedio de calificaciones vigentes, puesto con empates (1,1,3).
create function public.get_ranking(p_event_id uuid)
returns table (
  category_id uuid, category_name text, category_order integer,
  group_id uuid, group_name text, average numeric, jurors_count integer, "position" integer, is_tie boolean
)
language plpgsql stable security definer set search_path = public as $$
declare admin boolean := public.is_admin();
begin
  if not admin then
    if not exists (select 1 from public.event_jurors where event_id = p_event_id and juror_id = auth.uid()) then
      raise exception 'not_assigned';
    end if;
    if not (select ranking_published from public.events where id = p_event_id) then
      raise exception 'ranking_not_published';
    end if;
  end if;
  return query
  with promedios as (
    select g.category_id, c.name as category_name, c.sort_order as category_order, g.id as group_id, g.name as group_name,
           round(avg(s.weighted_total), 2) as average, count(s.id)::integer as jurors_count
    from public.groups g
    join public.categories c on c.id = g.category_id
    left join public.scores s on s.group_id = g.id and s.annulled_at is null
    where g.event_id = p_event_id and g.disqualified_at is null
    group by g.category_id, c.name, c.sort_order, g.id, g.name
  ), puestos as (
    select p.*,
      case when p.average is null then null
           else (rank() over (partition by p.category_id order by p.average desc nulls last))::integer end as pos
    from promedios p
  )
  select pu.category_id, pu.category_name, pu.category_order, pu.group_id, pu.group_name, pu.average,
         case when admin then pu.jurors_count else null end,
         pu.pos,
         pu.average is not null and count(*) over (partition by pu.category_id, pu.average) > 1
  from puestos pu
  order by pu.category_order, pu.pos nulls last, pu.group_name;
end $$;

create function public.get_report_data(p_event_id uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare result jsonb;
begin
  if not public.is_admin() then raise exception 'not_allowed'; end if;
  select jsonb_build_object(
    'event', (select to_jsonb(e) - 'created_at' - 'updated_at' from public.events e where e.id = p_event_id),
    'generated_at', now(),
    'criteria', (select jsonb_agg(jsonb_build_object('id', id, 'name', name, 'weight', weight) order by sort_order) from public.criteria),
    'ranking', (select coalesce(jsonb_agg(to_jsonb(r)), '[]'::jsonb) from public.get_ranking(p_event_id) r),
    'groups', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', g.id, 'name', g.name, 'category_id', g.category_id, 'performance_night', g.performance_night,
        'performance_order', g.performance_order, 'disqualified', g.disqualified_at is not null,
        'disqualification_reason', g.disqualification_reason,
        'penalties_count', (select count(*) from public.scores s where s.group_id = g.id and s.annulled_at is null and s.penalized),
        'criteria_averages', (
          select coalesce(jsonb_agg(jsonb_build_object('criterion_id', c.id, 'average', (
            select round(avg(si.value), 2) from public.score_items si join public.scores s on s.id = si.score_id
            where s.group_id = g.id and s.annulled_at is null and si.criterion_id = c.id
          )) order by c.sort_order), '[]'::jsonb) from public.criteria c
        )
      ) order by g.performance_night, g.performance_order), '[]'::jsonb)
      from public.groups g where g.event_id = p_event_id
    ),
    'categories', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'name', name, 'sort_order', sort_order) order by sort_order), '[]'::jsonb)
                   from public.categories where event_id = p_event_id)
  ) into result;
  return result;
end $$;

-- ───────────── RLS ─────────────
alter table public.profiles enable row level security;
alter table public.events enable row level security;
alter table public.categories enable row level security;
alter table public.groups enable row level security;
alter table public.group_contacts enable row level security;
alter table public.event_jurors enable row level security;
alter table public.criteria enable row level security;
alter table public.scores enable row level security;
alter table public.score_items enable row level security;

create function public.is_assigned(p_event_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.event_jurors where event_id = p_event_id and juror_id = auth.uid())
$$;

create policy profiles_select on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());

create policy events_select on public.events for select to authenticated using (public.is_admin() or public.is_assigned(id));
create policy events_insert on public.events for insert to authenticated with check (public.is_admin());
create policy events_update on public.events for update to authenticated using (public.is_admin()) with check (public.is_admin());

create policy categories_select on public.categories for select to authenticated using (public.is_admin() or public.is_assigned(event_id));
create policy categories_write on public.categories for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy groups_select on public.groups for select to authenticated using (public.is_admin() or public.is_assigned(event_id));
create policy groups_write on public.groups for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy group_contacts_admin on public.group_contacts for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy event_jurors_select on public.event_jurors for select to authenticated using (public.is_admin() or juror_id = auth.uid());
create policy event_jurors_write on public.event_jurors for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy criteria_select on public.criteria for select to authenticated using (true);

create policy scores_select on public.scores for select to authenticated using (public.is_admin() or juror_id = auth.uid());
create policy score_items_select on public.score_items for select to authenticated using (
  exists (select 1 from public.scores s where s.id = score_id and (public.is_admin() or s.juror_id = auth.uid()))
);
-- Sin políticas de escritura en scores/score_items: solo por submit_score y annul_score.

revoke all on function public.submit_score(uuid, jsonb, boolean, text) from public, anon;
revoke all on function public.annul_score(uuid, text) from public, anon;
revoke all on function public.get_ranking(uuid) from public, anon;
revoke all on function public.get_report_data(uuid) from public, anon;
grant execute on function public.submit_score(uuid, jsonb, boolean, text) to authenticated;
grant execute on function public.annul_score(uuid, text) to authenticated;
grant execute on function public.get_ranking(uuid) to authenticated;
grant execute on function public.get_report_data(uuid) to authenticated;
-- Funciones de trigger y de apoyo a RLS: nunca por /rest/v1/rpc para anon.
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.event_jurors_guard() from public, anon, authenticated;
revoke all on function public.is_admin() from public, anon;
revoke all on function public.is_assigned(uuid) from public, anon;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_assigned(uuid) to authenticated;

-- ───────────── Storage ─────────────
-- Bucket privado: el navegador no lo lee directo; /api/archivos sube (admin) y emite URLs firmadas de 5 minutos.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('archivos', 'archivos', false, 10485760, array['image/png', 'image/jpeg', 'image/webp', 'application/pdf'])
on conflict (id) do nothing;

create policy archivos_select on storage.objects for select to authenticated using (bucket_id = 'archivos');
create policy archivos_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'archivos' and public.is_admin());
create policy archivos_update on storage.objects for update to authenticated
  using (bucket_id = 'archivos' and public.is_admin()) with check (bucket_id = 'archivos' and public.is_admin());
create policy archivos_delete on storage.objects for delete to authenticated
  using (bucket_id = 'archivos' and public.is_admin());
