-- DeadQuery — pengaturan global khusus admin/pemilik situs.
-- Jalankan seluruh file ini di Supabase Dashboard → SQL Editor → Run.
-- PENTING: ganti GANTI_EMAIL_ADMIN di bawah dengan email akun admin
-- yang dipakai masuk ke DeadQuery sebelum menekan Run.
-- Aman dijalankan ulang (idempotent).

create table if not exists public.admin_emails (
  email text primary key,
  created_at timestamptz not null default now()
);

insert into public.admin_emails (email)
values (lower('GANTI_EMAIL_ADMIN'))
on conflict (email) do nothing;

create table if not exists public.app_settings (
  id integer primary key check (id = 1),
  enabled boolean not null default true,
  sound boolean not null default true,
  scare boolean not null default true,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

insert into public.app_settings (id, enabled, sound, scare)
values (1, true, true, true)
on conflict (id) do nothing;

alter table public.admin_emails enable row level security;
alter table public.app_settings enable row level security;

-- Daftar email admin tidak diberi policy/grant publik: tidak bisa dibaca
-- atau diubah dari browser. Hanya SQL Editor/service role yang mengelolanya.
revoke all on public.admin_emails from anon, authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_emails
    where email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Semua player boleh membaca pengaturan global agar game mengikuti
-- keputusan admin. Hanya admin yang boleh mengubahnya.
drop policy if exists "app_settings_select_public" on public.app_settings;
create policy "app_settings_select_public" on public.app_settings
  for select to anon, authenticated using (true);

drop policy if exists "app_settings_update_admin" on public.app_settings;
create policy "app_settings_update_admin" on public.app_settings
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

revoke all on public.app_settings from anon, authenticated;
grant select on public.app_settings to anon, authenticated;
grant update on public.app_settings to authenticated;

-- Pemeriksaan cepat setelah Run:
-- select * from public.app_settings;
-- select email from public.admin_emails;
