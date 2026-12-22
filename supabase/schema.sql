-- DeadQuery — skema Supabase untuk akun, cloud save, dan leaderboard.
-- Jalankan seluruh file ini di Supabase Dashboard → SQL Editor → Run.
-- Aman dijalankan ulang (idempotent untuk tabel dan policy utama).

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  detective_name text not null default 'Detektif',
  badge text not null default 'Q',
  updated_at timestamptz not null default now()
);

create table if not exists public.progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  points integer not null default 0 check (points >= 0),
  accusation_score integer not null default 0 check (accusation_score between 0 and 100),
  quests_solved integer not null default 0 check (quests_solved between 0 and 16),
  updated_at timestamptz not null default now()
);

create table if not exists public.scores (
  user_id uuid primary key references auth.users(id) on delete cascade,
  detective_name text not null default 'Detektif',
  points integer not null default 0 check (points >= 0),
  accusation_score integer not null default 0 check (accusation_score between 0 and 100),
  quests_solved integer not null default 0 check (quests_solved between 0 and 16),
  clean_quests integer not null default 0 check (clean_quests between 0 and 16),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.progress enable row level security;
alter table public.scores enable row level security;

-- Profil: hanya pemilik yang bisa membaca dan mengubah.
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select to authenticated using (auth.uid() = id);
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated with check (auth.uid() = id);
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- Progres cloud: hanya pemilik. Isi state tidak pernah publik.
drop policy if exists "progress_select_own" on public.progress;
create policy "progress_select_own" on public.progress
  for select to authenticated using (auth.uid() = user_id);
drop policy if exists "progress_insert_own" on public.progress;
create policy "progress_insert_own" on public.progress
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "progress_update_own" on public.progress;
create policy "progress_update_own" on public.progress
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Skor leaderboard: publik untuk dibaca, hanya pemilik yang bisa menulis skornya.
drop policy if exists "scores_select_public" on public.scores;
create policy "scores_select_public" on public.scores
  for select to anon, authenticated using (true);
drop policy if exists "scores_insert_own" on public.scores;
create policy "scores_insert_own" on public.scores
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "scores_update_own" on public.scores;
create policy "scores_update_own" on public.scores
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index if not exists scores_leaderboard_idx
  on public.scores (points desc, accusation_score desc, quests_solved desc);

-- Hak akses Data API (PostgREST). RLS di atas tetap membatasi baris per pemilik.
grant select on public.scores to anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update on public.progress to authenticated;
grant insert, update on public.scores to authenticated;
