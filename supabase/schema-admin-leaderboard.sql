-- DeadQuery: admin tetap bisa bermain, tetapi tidak tampil di leaderboard.
-- Jalankan sekali di Supabase SQL Editor setelah schema-admin.sql.
-- Aman dijalankan ulang.

create or replace function public.is_admin_user(p_user_id uuid)
returns boolean
language sql
security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from auth.users u
    join public.admin_emails a
      on lower(a.email) = lower(u.email)
    where u.id = p_user_id
  );
$$;

revoke all on function public.is_admin_user(uuid) from public;
grant execute on function public.is_admin_user(uuid) to anon, authenticated;

-- Hapus skor admin yang sudah terlanjur masuk leaderboard.
delete from public.scores s
where public.is_admin_user(s.user_id);

-- Leaderboard publik tidak boleh membaca baris milik admin.
drop policy if exists "scores_select_public" on public.scores;
create policy "scores_select_public" on public.scores
  for select
  to anon, authenticated
  using (not public.is_admin_user(user_id));

-- Cegah skor admin masuk lagi, termasuk dari versi web lama.
create or replace function public.guard_admin_score()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if public.is_admin_user(new.user_id) then
    return null;
  end if;
  return new;
end;
$$;

drop trigger if exists scores_guard_admin on public.scores;
create trigger scores_guard_admin
  before insert or update on public.scores
  for each row execute function public.guard_admin_score();
