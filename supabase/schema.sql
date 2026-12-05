-- Apply once from the Supabase SQL Editor as the project owner. Back up the
-- project and inspect existing tables before applying to a production project.
create extension if not exists pgcrypto;

create table if not exists public.blogs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  excerpt text not null,
  date text not null,
  images text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null,
  rating integer not null check (rating between 1 and 5),
  text text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  name text not null,
  role text not null check (role in ('admin', 'founder')),
  password_last_changed timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.naa_is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.admin_profiles p
    where p.id = auth.uid()
      and p.role in ('admin', 'founder')
      and p.password_last_changed > now() - interval '180 days'
  );
$$;

create or replace function public.naa_payment_screenshot_exists(
  p_registration_id uuid,
  p_screenshot_path text
)
returns boolean
language sql
stable
security definer
set search_path = public, storage, pg_temp
as $$
  select p_screenshot_path ~ (
    '^' || p_registration_id::text ||
    '/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}[.]jpg$'
  )
  and exists (
    select 1
    from storage.objects o
    where o.bucket_id = 'payment-screenshots'
      and o.name = p_screenshot_path
  );
$$;
revoke all on function public.naa_payment_screenshot_exists(uuid, text) from public;
grant execute on function public.naa_payment_screenshot_exists(uuid, text) to anon, authenticated;

create table if not exists public.site_content_state (
  id integer primary key check (id = 1),
  initialized boolean not null default false,
  updated_at timestamptz not null default now()
);
insert into public.site_content_state (id, initialized)
values (1, false)
on conflict (id) do nothing;

create table if not exists public.art_forms (
  id text primary key,
  data jsonb not null,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.journey_items (
  id text primary key,
  item_type text not null check (item_type in ('production', 'stage')),
  data jsonb not null,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.team_members (
  id text primary key,
  data jsonb not null,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.news_posts (
  id uuid primary key default gen_random_uuid(),
  headline text not null,
  date date not null,
  category text not null check (category in ('Upcoming Performance', 'Announcement', 'Workshop', 'Achievement')),
  description text not null default '',
  image_url text not null,
  action_label text,
  action_url text,
  pinned boolean not null default false,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.registration_settings (
  id integer primary key check (id = 1),
  is_open boolean not null default false,
  event_name text not null default '',
  fee_inr numeric(10,2) not null default 0 check (fee_inr >= 0),
  upi_id text not null default '',
  qr_code_url text not null default '',
  manager_whatsapp text not null default '',
  check (
    not is_open
    or (
      event_name <> ''
      and fee_inr > 0
      and upi_id ~ '^[^@[:space:]]+@[^@[:space:]]+$'
      and qr_code_url <> ''
      and manager_whatsapp ~ '^[+0-9 ()-]{8,20}$'
    )
  ),
  updated_at timestamptz not null default now()
);
insert into public.registration_settings (id)
values (1)
on conflict (id) do nothing;

create or replace function public.naa_registration_open()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select s.is_open from public.registration_settings s where s.id = 1), false);
$$;

create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  participant_name text not null,
  age_category text not null,
  phone text not null,
  email text not null,
  event_name text not null,
  utr text not null unique check (utr ~ '^[0-9]{12}$'),
  screenshot_path text not null,
  status text not null default 'Pending Verification'
    check (status in ('Pending Verification', 'Verified', 'Rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.save_site_content(p_content jsonb)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  item jsonb;
  item_id text;
begin
  if not public.naa_is_admin() then
    raise exception 'Authorized administrator access is required.';
  end if;

  delete from public.art_forms
  where id not in (
    select value->>'id'
    from jsonb_array_elements(coalesce(p_content->'art_forms', '[]'::jsonb))
  );
  for item in select value from jsonb_array_elements(coalesce(p_content->'art_forms', '[]'::jsonb)) loop
    item_id := item->>'id';
    if item_id is null or item_id = '' then raise exception 'Every art form needs an id.'; end if;
    insert into public.art_forms (id, data, active, sort_order)
    values (item_id, item, coalesce((item->>'active')::boolean, true), coalesce((item->>'order')::integer, 0))
    on conflict (id) do update set
      data = excluded.data,
      active = excluded.active,
      sort_order = excluded.sort_order,
      updated_at = now();
  end loop;

  delete from public.journey_items
  where id not in (
    select value->>'id'
    from jsonb_array_elements(coalesce(p_content->'journey_items', '[]'::jsonb))
  );
  for item in select value from jsonb_array_elements(coalesce(p_content->'journey_items', '[]'::jsonb)) loop
    item_id := item->>'id';
    if item_id is null or item_id = '' then raise exception 'Every journey item needs an id.'; end if;
    insert into public.journey_items (id, item_type, data, active, sort_order)
    values (
      item_id,
      case when item->>'type' = 'stage' then 'stage' else 'production' end,
      item,
      coalesce((item->>'active')::boolean, true),
      coalesce((item->>'order')::integer, 0)
    )
    on conflict (id) do update set
      item_type = excluded.item_type,
      data = excluded.data,
      active = excluded.active,
      sort_order = excluded.sort_order,
      updated_at = now();
  end loop;

  delete from public.team_members
  where id not in (
    select value->>'id'
    from jsonb_array_elements(coalesce(p_content->'team_members', '[]'::jsonb))
  );
  for item in select value from jsonb_array_elements(coalesce(p_content->'team_members', '[]'::jsonb)) loop
    item_id := item->>'id';
    if item_id is null or item_id = '' then raise exception 'Every team member needs an id.'; end if;
    insert into public.team_members (id, data, active, sort_order)
    values (item_id, item, coalesce((item->>'active')::boolean, true), coalesce((item->>'order')::integer, 0))
    on conflict (id) do update set
      data = excluded.data,
      active = excluded.active,
      sort_order = excluded.sort_order,
      updated_at = now();
  end loop;

  update public.site_content_state
  set initialized = true, updated_at = now()
  where id = 1;
end;
$$;
revoke all on function public.save_site_content(jsonb) from public;
grant execute on function public.save_site_content(jsonb) to authenticated;

create or replace function public.naa_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
do $$
declare
  table_name text;
begin
  foreach table_name in array array['admin_profiles','art_forms','journey_items','team_members','news_posts','registration_settings','event_registrations'] loop
    execute format('drop trigger if exists %I_touch_updated_at on public.%I', table_name, table_name);
    execute format('create trigger %I_touch_updated_at before update on public.%I for each row execute function public.naa_touch_updated_at()', table_name, table_name);
  end loop;
end;
$$;

create or replace function public.naa_password_changed()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.encrypted_password is distinct from old.encrypted_password then
    update public.admin_profiles
    set password_last_changed = now(), updated_at = now()
    where id = new.id;
  end if;
  return new;
end;
$$;
drop trigger if exists naa_password_changed on auth.users;
create trigger naa_password_changed
after update of encrypted_password on auth.users
for each row execute function public.naa_password_changed();

alter table public.blogs enable row level security;
alter table public.reviews enable row level security;
alter table public.admin_profiles enable row level security;
alter table public.site_content_state enable row level security;
alter table public.art_forms enable row level security;
alter table public.journey_items enable row level security;
alter table public.team_members enable row level security;
alter table public.news_posts enable row level security;
alter table public.registration_settings enable row level security;
alter table public.event_registrations enable row level security;

grant select, insert, update, delete on public.blogs, public.reviews to authenticated;
grant select on public.blogs, public.reviews to anon;
grant select on public.admin_profiles to authenticated;
grant select on public.site_content_state to anon, authenticated;
grant select, insert, update, delete on public.art_forms, public.journey_items, public.team_members to authenticated;
grant select on public.art_forms, public.journey_items, public.team_members to anon;
grant select, insert, update, delete on public.news_posts to authenticated;
grant select on public.news_posts to anon;
grant select, insert, update, delete on public.registration_settings to authenticated;
grant select on public.registration_settings to anon;
grant insert on public.event_registrations to anon, authenticated;
grant select, update, delete on public.event_registrations to authenticated;

drop policy if exists "Public can view blogs" on public.blogs;
create policy "Public can view blogs" on public.blogs
for select to anon, authenticated using (true);
drop policy if exists "Public can view reviews" on public.reviews;
create policy "Public can view reviews" on public.reviews
for select to anon, authenticated using (true);

drop policy if exists "Authenticated users can insert blogs" on public.blogs;
drop policy if exists "Authenticated users can update blogs" on public.blogs;
drop policy if exists "Authenticated users can delete blogs" on public.blogs;
drop policy if exists "Admin manages blogs" on public.blogs;
create policy "Admin manages blogs" on public.blogs
for all to authenticated using (public.naa_is_admin()) with check (public.naa_is_admin());
drop policy if exists "Authenticated users can insert reviews" on public.reviews;
drop policy if exists "Authenticated users can update reviews" on public.reviews;
drop policy if exists "Authenticated users can delete reviews" on public.reviews;
drop policy if exists "Admin manages reviews" on public.reviews;
create policy "Admin manages reviews" on public.reviews
for all to authenticated using (public.naa_is_admin()) with check (public.naa_is_admin());

drop policy if exists "Admin profile self read" on public.admin_profiles;
create policy "Admin profile self read" on public.admin_profiles
for select to authenticated using (id = auth.uid());
drop policy if exists "Public reads content state" on public.site_content_state;
create policy "Public reads content state" on public.site_content_state
for select to anon, authenticated using (true);

do $$
declare
  table_name text;
begin
  foreach table_name in array array['art_forms','journey_items','team_members'] loop
    execute format('drop policy if exists %I on public.%I', table_name || '_public_read', table_name);
    execute format('create policy %I on public.%I for select to anon, authenticated using (active or public.naa_is_admin())', table_name || '_public_read', table_name);
    execute format('drop policy if exists %I on public.%I', table_name || '_admin_manage', table_name);
    execute format('create policy %I on public.%I for all to authenticated using (public.naa_is_admin()) with check (public.naa_is_admin())', table_name || '_admin_manage', table_name);
  end loop;
end;
$$;

drop policy if exists "Public reads published news" on public.news_posts;
create policy "Public reads published news" on public.news_posts
for select to anon, authenticated using (published or public.naa_is_admin());
drop policy if exists "Admins manage news" on public.news_posts;
create policy "Admins manage news" on public.news_posts
for all to authenticated using (public.naa_is_admin()) with check (public.naa_is_admin());

drop policy if exists "Public reads registration settings" on public.registration_settings;
create policy "Public reads registration settings" on public.registration_settings
for select to anon, authenticated using (true);
drop policy if exists "Admins manage registration settings" on public.registration_settings;
create policy "Admins manage registration settings" on public.registration_settings
for all to authenticated using (public.naa_is_admin()) with check (public.naa_is_admin());

drop policy if exists "Public creates pending registrations while open" on public.event_registrations;
create policy "Public creates pending registrations while open" on public.event_registrations
for insert to anon, authenticated
with check (
  public.naa_registration_open()
  and status = 'Pending Verification'
  and event_name = (select event_name from public.registration_settings where id = 1)
  and utr ~ '^[0-9]{12}$'
  and email ~* '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$'
  and phone ~ '^[+0-9 ()-]{8,20}$'
  and public.naa_payment_screenshot_exists(id, screenshot_path)
);
drop policy if exists "Admins read registrations" on public.event_registrations;
create policy "Admins read registrations" on public.event_registrations
for select to authenticated using (public.naa_is_admin());
drop policy if exists "Admins update registrations" on public.event_registrations;
create policy "Admins update registrations" on public.event_registrations
for update to authenticated using (public.naa_is_admin()) with check (public.naa_is_admin());
drop policy if exists "Admins delete registrations" on public.event_registrations;
create policy "Admins delete registrations" on public.event_registrations
for delete to authenticated using (public.naa_is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('public-content', 'public-content', true, 8388608, array['image/jpeg','image/png','image/webp','image/gif']),
  ('payment-screenshots', 'payment-screenshots', false, 8388608, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public reads website images" on storage.objects;
create policy "Public reads website images" on storage.objects
for select to anon, authenticated using (bucket_id = 'public-content');
drop policy if exists "Admins upload website images" on storage.objects;
create policy "Admins upload website images" on storage.objects
for insert to authenticated with check (bucket_id = 'public-content' and public.naa_is_admin());
drop policy if exists "Admins update website images" on storage.objects;
create policy "Admins update website images" on storage.objects
for update to authenticated using (bucket_id = 'public-content' and public.naa_is_admin())
with check (bucket_id = 'public-content' and public.naa_is_admin());
drop policy if exists "Admins delete website images" on storage.objects;
create policy "Admins delete website images" on storage.objects
for delete to authenticated using (bucket_id = 'public-content' and public.naa_is_admin());

drop policy if exists "Public submits payment screenshot while open" on storage.objects;
create policy "Public submits payment screenshot while open" on storage.objects
for insert to anon, authenticated
with check (
  bucket_id = 'payment-screenshots'
  and public.naa_registration_open()
  and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}[.]jpg$'
);
drop policy if exists "Admins read payment screenshots" on storage.objects;
create policy "Admins read payment screenshots" on storage.objects
for select to authenticated using (bucket_id = 'payment-screenshots' and public.naa_is_admin());
drop policy if exists "Admins delete payment screenshots" on storage.objects;
create policy "Admins delete payment screenshots" on storage.objects
for delete to authenticated using (bucket_id = 'payment-screenshots' and public.naa_is_admin());

do $$
declare
  table_name text;
begin
  foreach table_name in array array['art_forms','journey_items','team_members','news_posts','registration_settings','event_registrations'] loop
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = table_name
    ) then
      execute format('alter publication supabase_realtime add table public.%I', table_name);
    end if;
  end loop;
end;
$$;

-- Book a Trial enquiries (public insert only; admins read and manage).
create table if not exists public.trial_requests (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(btrim(full_name)) between 1 and 120),
  phone text not null check (phone ~ '^[+0-9][0-9 -]{6,24}$'),
  email text not null default '' check (char_length(email) <= 254),
  trial_date date not null,
  art_form text not null default '' check (char_length(art_form) <= 80),
  experience text not null default '' check (char_length(experience) <= 40),
  message text not null default '' check (char_length(message) <= 2000),
  status text not null default 'New' check (status in ('New', 'Contacted', 'Closed')),
  created_at timestamptz not null default now()
);

alter table public.trial_requests enable row level security;

grant insert on public.trial_requests to anon, authenticated;
grant select, update, delete on public.trial_requests to authenticated;

drop policy if exists "Public submits trial requests" on public.trial_requests;
create policy "Public submits trial requests" on public.trial_requests
  for insert to anon, authenticated with check (status = 'New');

drop policy if exists "Admins manage trial requests" on public.trial_requests;
create policy "Admins manage trial requests" on public.trial_requests
  for all to authenticated using (public.naa_is_admin()) with check (public.naa_is_admin());
