-- Kei Madison website: photo gallery, contact inquiries and admin access.
-- Built by SAP Development Solutions, LLC.
-- Run ONCE in Supabase > SQL Editor > New query on a NEW project. Paste everything, press Run.
-- Security model:
--   * The website only calls the functions below. Browsers never touch tables directly.
--   * Visitors can see PUBLISHED photos and send the "Work with Kei" form. That's all.
--   * Photos live in a PUBLIC bucket (they're meant to be seen) but only admins can
--     upload or delete them.
--   * Admins are the logins listed in public.admins. Every admin function checks that.
-- Errors use the format "CODE|message" (the website shows the message part).

-- ------------------------------------------------------------------ tables
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.photos (
  id uuid primary key default gen_random_uuid(),
  path text not null unique check (path ~ '^gallery/[A-Za-z0-9_-]{1,80}\.(jpg|jpeg|png|webp)$'),
  title text not null check (length(title) between 1 and 100),
  caption text not null default '' check (length(caption) <= 240),
  alt text not null default '' check (length(alt) <= 200),          -- what the photo shows, for screen readers
  credit text not null default '' check (length(credit) <= 100),    -- photographer, if known
  rights_ok boolean not null check (rights_ok),                      -- uploader confirmed Kei owns it or has permission
  is_hero boolean not null default false,                            -- the portrait on the home page
  published boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now()
);
create unique index photos_one_hero on public.photos (is_hero) where is_hero;

create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 80),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and length(email) <= 120),
  phone text not null default '' check (length(phone) <= 30),
  org text not null default '' check (length(org) <= 120),
  kind text not null check (length(kind) between 1 and 60),
  message text not null check (length(message) between 1 and 3000),
  handled boolean not null default false,
  created_at timestamptz not null default now()
);
create index inquiries_recent on public.inquiries (created_at desc);

alter table public.admins enable row level security;
alter table public.photos enable row level security;
alter table public.inquiries enable row level security;
revoke all on all tables in schema public from anon, authenticated;

-- ------------------------------------------------------------------ photo storage
-- kei-photos: PUBLIC to view. 10 MB per file, images only. Only admins can add or remove.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('kei-photos', 'kei-photos', true, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create function public.is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid()) $$;

create policy "admins manage kei photos" on storage.objects for all to authenticated
  using (bucket_id = 'kei-photos' and public.is_admin())
  with check (bucket_id = 'kei-photos' and public.is_admin()
    and name ~ '^gallery/[A-Za-z0-9_-]{1,80}\.(jpg|jpeg|png|webp)$');

create function public._require_admin() returns void language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'AUTH|Please sign in.'; end if;
  if not public.is_admin() then raise exception 'FORBIDDEN|This login isn''t an admin for this site.'; end if;
end $$;

-- ------------------------------------------------------------------ public functions
create function public.list_photos() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('path', p.path, 'title', p.title, 'caption', p.caption, 'alt', p.alt,
    'credit', p.credit, 'is_hero', p.is_hero) order by p.is_hero desc, p.sort, p.created_at), '[]'::jsonb)
  from public.photos p where p.published $$;

create function public.submit_inquiry(p_name text, p_email text, p_phone text, p_org text, p_kind text, p_message text)
returns void language plpgsql security definer set search_path = public as $$
declare v_email text := lower(trim(coalesce(p_email, '')));
begin
  if length(trim(coalesce(p_name, ''))) not between 1 and 80 then raise exception 'INVALID|Please enter your name.'; end if;
  if v_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(v_email) > 120 then raise exception 'INVALID|Please enter a valid email address.'; end if;
  if length(trim(coalesce(p_kind, ''))) not between 1 and 60 then raise exception 'INVALID|Please choose what your inquiry is about.'; end if;
  if length(trim(coalesce(p_message, ''))) not between 1 and 3000 then raise exception 'INVALID|Please write a message (up to 3,000 characters).'; end if;
  if length(coalesce(p_phone, '')) > 30 or length(coalesce(p_org, '')) > 120 then raise exception 'INVALID|Phone or organization is too long.'; end if;
  -- rate limits: 3 per email per day, 40 site-wide per hour
  if (select count(*) from public.inquiries where email = v_email and created_at > now() - interval '1 day') >= 3 then
    raise exception 'RATE|You''ve already sent a few messages today. Kei''s team will be in touch.'; end if;
  if (select count(*) from public.inquiries where created_at > now() - interval '1 hour') >= 40 then
    raise exception 'RATE|We''re getting a lot of messages right now. Please try again in an hour.'; end if;
  insert into public.inquiries (name, email, phone, org, kind, message)
  values (trim(p_name), v_email, trim(coalesce(p_phone, '')), trim(coalesce(p_org, '')), trim(p_kind), trim(p_message));
end $$;

-- ------------------------------------------------------------------ admin functions
create function public.admin_me() returns boolean language plpgsql stable security definer set search_path = public as $$
begin perform public._require_admin(); return true; end $$;

create function public.admin_list_photos() returns jsonb language plpgsql stable security definer set search_path = public as $$
begin perform public._require_admin();
  return (select coalesce(jsonb_agg(to_jsonb(p) order by p.is_hero desc, p.sort, p.created_at), '[]'::jsonb) from public.photos p); end $$;

-- The file must already be uploaded to storage (the admin page uploads first, then calls this).
create function public.admin_add_photo(p_path text, p_title text, p_caption text, p_alt text, p_credit text, p_rights_ok boolean)
returns uuid language plpgsql security definer set search_path = public, storage as $$
declare v_id uuid;
begin perform public._require_admin();
  if p_rights_ok is not true then raise exception 'RIGHTS|Confirm Kei owns this photo or has permission to post it.'; end if;
  if length(trim(coalesce(p_title, ''))) not between 1 and 100 then raise exception 'INVALID|Give the photo a title.'; end if;
  if not exists (select 1 from storage.objects o where o.bucket_id = 'kei-photos' and o.name = p_path) then
    raise exception 'INVALID|That photo file wasn''t found. Try uploading again.'; end if;
  insert into public.photos (path, title, caption, alt, credit, rights_ok, sort)
  values (p_path, trim(p_title), trim(coalesce(p_caption, '')), trim(coalesce(p_alt, '')), trim(coalesce(p_credit, '')), true,
          coalesce((select max(sort) + 1 from public.photos), 0))
  returning id into v_id;
  return v_id;
end $$;

create function public.admin_update_photo(p_id uuid, p_title text, p_caption text, p_alt text, p_credit text, p_published boolean)
returns void language plpgsql security definer set search_path = public as $$
begin perform public._require_admin();
  if length(trim(coalesce(p_title, ''))) not between 1 and 100 then raise exception 'INVALID|Give the photo a title.'; end if;
  update public.photos set title = trim(p_title), caption = trim(coalesce(p_caption, '')), alt = trim(coalesce(p_alt, '')),
    credit = trim(coalesce(p_credit, '')), published = coalesce(p_published, published) where id = p_id;
  if not found then raise exception 'NOT_FOUND|That photo no longer exists.'; end if;
end $$;

create function public.admin_set_hero(p_id uuid) returns void language plpgsql security definer set search_path = public as $$
begin perform public._require_admin();
  if not exists (select 1 from public.photos where id = p_id) then raise exception 'NOT_FOUND|That photo no longer exists.'; end if;
  update public.photos set is_hero = false where is_hero;
  update public.photos set is_hero = true, published = true where id = p_id;
end $$;

create function public.admin_move_photo(p_id uuid, p_dir int) returns void language plpgsql security definer set search_path = public as $$
declare v_list uuid[]; v_i int; v_j int;
begin perform public._require_admin();
  select array_agg(id order by sort, created_at) into v_list from public.photos;
  v_i := array_position(v_list, p_id);
  if v_i is null then raise exception 'NOT_FOUND|That photo no longer exists.'; end if;
  v_j := v_i + sign(coalesce(p_dir, 0))::int;
  if v_j < 1 or v_j > array_length(v_list, 1) or v_j = v_i then return; end if;
  v_list[v_i] := v_list[v_j]; v_list[v_j] := p_id;
  update public.photos p set sort = x.ord from unnest(v_list) with ordinality as x(id, ord) where p.id = x.id;
end $$;

-- Returns the file path so the admin page can remove the file from storage too.
create function public.admin_delete_photo(p_id uuid) returns text language plpgsql security definer set search_path = public as $$
declare v_path text;
begin perform public._require_admin();
  delete from public.photos where id = p_id returning path into v_path;
  if v_path is null then raise exception 'NOT_FOUND|That photo no longer exists.'; end if;
  return v_path;
end $$;

create function public.admin_list_inquiries() returns jsonb language plpgsql stable security definer set search_path = public as $$
begin perform public._require_admin();
  return (select coalesce(jsonb_agg(to_jsonb(i) order by i.handled, i.created_at desc), '[]'::jsonb)
          from (select * from public.inquiries order by handled, created_at desc limit 500) i); end $$;

create function public.admin_mark_inquiry(p_id uuid, p_handled boolean) returns void language plpgsql security definer set search_path = public as $$
begin perform public._require_admin();
  update public.inquiries set handled = coalesce(p_handled, true) where id = p_id;
  if not found then raise exception 'NOT_FOUND|That inquiry no longer exists.'; end if;
end $$;

create function public.admin_delete_inquiry(p_id uuid) returns void language plpgsql security definer set search_path = public as $$
begin perform public._require_admin();
  delete from public.inquiries where id = p_id;
end $$;

-- ------------------------------------------------------------------ permissions
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.list_photos(), public.submit_inquiry(text, text, text, text, text, text), public.is_admin() to anon, authenticated;
grant execute on function public.admin_me(), public.admin_list_photos(), public.admin_add_photo(text, text, text, text, text, boolean),
  public.admin_update_photo(uuid, text, text, text, text, boolean), public.admin_set_hero(uuid), public.admin_move_photo(uuid, int),
  public.admin_delete_photo(uuid), public.admin_list_inquiries(), public.admin_mark_inquiry(uuid, boolean), public.admin_delete_inquiry(uuid)
  to authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
