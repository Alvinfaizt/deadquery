-- DeadQuery — username unik untuk leaderboard.
-- Jalankan seluruh file ini di Supabase Dashboard → SQL Editor → Run.
-- Aman dijalankan ulang.

alter table public.profiles
  add column if not exists username text;

create unique index if not exists profiles_username_unique_idx
  on public.profiles (lower(username))
  where username is not null;

create or replace function public.claim_username(p_username text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_username text := trim(coalesce(p_username, ''));
begin
  if v_user is null then
    raise exception 'Kamu harus login terlebih dahulu.';
  end if;

  if v_username !~ '^[A-Za-z0-9_.]{3,24}$' then
    raise exception 'Username harus 3-24 karakter: huruf, angka, titik, atau garis bawah.';
  end if;

  if lower(v_username) in ('kamu', 'detektif', 'admin', 'deadquery') then
    raise exception 'Username itu tidak bisa dipakai. Pilih username lain.';
  end if;

  insert into public.profiles (id, detective_name, username, updated_at)
  values (v_user, v_username, v_username, now())
  on conflict (id) do update
    set detective_name = excluded.detective_name,
        username = excluded.username,
        updated_at = now();

  update public.scores
     set detective_name = v_username,
         updated_at = now()
   where user_id = v_user;

  return v_username;
exception
  when unique_violation then
    raise exception 'Username sudah dipakai player lain. Pilih username lain.';
end;
$$;

revoke all on function public.claim_username(text) from public, anon;
grant execute on function public.claim_username(text) to authenticated;
