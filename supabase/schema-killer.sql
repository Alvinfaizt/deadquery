-- DeadQuery — Killer Mingguan.
-- Jalankan SETELAH supabase/schema.sql, di Supabase Dashboard → SQL Editor → Run.
-- Aman dijalankan ulang (idempotent).
--
-- Aturan main:
--   * Satu killer diundi random tiap minggu (Senin–Minggu, Asia/Makassar)
--     dari member yang sudah pernah mengunggah skor (baris di public.scores).
--   * Killer menerima undangan lewat email (dikirim manual oleh pemilik situs,
--     lihat README-online.md), lalu menerima/menolak undangan di dalam game.
--   * Status killer hanya aktif pukul 20.00–05.00 WITA. Di luar jam itu
--     killer adalah detektif biasa dan pencurian ditolak server.
--   * Killer bisa mencuri 10 poin dari pemain yang sedang aktif
--     (heartbeat < 10 menit), maksimal sebesar poin efektif korban,
--     dan satu korban hanya bisa dicuri sekali per malam (tanggal WITA).
--   * Poin curian disimpan sebagai scores.points_adjustment supaya tidak
--     tertimpa sinkronisasi progres quest. Poin efektif leaderboard =
--     points + points_adjustment.
--   * Identitas killer rahasia: tabel killer_weeks dan killer_steals tidak
--     punya policy publik; akses hanya lewat RPC security definer di bawah.

-- ---------------------------------------------------------------------------
-- Kolom penyesuaian poin (hasil curian / kehilangan poin)
-- ---------------------------------------------------------------------------
alter table public.scores
  add column if not exists points_adjustment integer not null default 0;

-- Pemain tidak boleh mengubah points_adjustment miliknya sendiri lewat
-- Data API (mis. memberi diri sendiri poin). Hanya fungsi server
-- (steal_points, berjalan sebagai pemilik fungsi) yang boleh mengubahnya.
-- Sinkronisasi skor biasa tetap boleh karena nilainya tidak berubah.
create or replace function public.guard_points_adjustment()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if current_user in ('anon', 'authenticated') then
    if tg_op = 'INSERT' then
      new.points_adjustment := 0;
    elsif new.points_adjustment is distinct from old.points_adjustment then
      raise exception 'points_adjustment hanya bisa diubah oleh server (fitur Killer Mingguan).';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists scores_guard_points_adjustment on public.scores;
create trigger scores_guard_points_adjustment
  before insert or update on public.scores
  for each row execute function public.guard_points_adjustment();

-- ---------------------------------------------------------------------------
-- Presence: siapa yang sedang aktif bermain (heartbeat dari klien)
-- ---------------------------------------------------------------------------
create table if not exists public.player_presence (
  user_id uuid primary key references auth.users(id) on delete cascade,
  detective_name text not null default 'Detektif',
  last_seen timestamptz not null default now()
);

alter table public.player_presence enable row level security;

-- Member yang sudah masuk boleh melihat siapa yang aktif (untuk daftar
-- target killer), tetapi hanya bisa menulis presence miliknya sendiri.
drop policy if exists "presence_select_authenticated" on public.player_presence;
create policy "presence_select_authenticated" on public.player_presence
  for select to authenticated using (true);
drop policy if exists "presence_insert_own" on public.player_presence;
create policy "presence_insert_own" on public.player_presence
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "presence_update_own" on public.player_presence;
create policy "presence_update_own" on public.player_presence
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

grant select, insert, update on public.player_presence to authenticated;

-- ---------------------------------------------------------------------------
-- Undian killer per minggu dan catatan pencurian (rahasia, tanpa policy)
-- ---------------------------------------------------------------------------
create table if not exists public.killer_weeks (
  week_start date primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'invited' check (status in ('invited', 'accepted', 'declined')),
  invited_at timestamptz not null default now(),
  responded_at timestamptz
);

create table if not exists public.killer_steals (
  id bigint generated always as identity primary key,
  week_start date not null,
  killer_id uuid not null references auth.users(id) on delete cascade,
  victim_id uuid not null references auth.users(id) on delete cascade,
  points integer not null check (points > 0),
  stolen_on date not null,
  created_at timestamptz not null default now(),
  unique (week_start, killer_id, victim_id, stolen_on)
);

alter table public.killer_weeks enable row level security;
alter table public.killer_steals enable row level security;

-- Sengaja TANPA policy dan TANPA grant untuk anon/authenticated:
-- identitas killer dan riwayat curian tidak bisa dibaca dari browser.
revoke all on public.killer_weeks from anon, authenticated;
revoke all on public.killer_steals from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Helper waktu Asia/Makassar (WITA)
-- ---------------------------------------------------------------------------
create or replace function public.killer_week_start()
returns date
language sql
stable
set search_path = public
as $$
  select (date_trunc('week', (now() at time zone 'Asia/Makassar')))::date;
$$;

create or replace function public.killer_is_active_hours()
returns boolean
language sql
stable
set search_path = public
as $$
  select extract(hour from (now() at time zone 'Asia/Makassar')) >= 20
      or extract(hour from (now() at time zone 'Asia/Makassar')) < 5;
$$;

revoke execute on function public.killer_week_start() from public, anon, authenticated;
revoke execute on function public.killer_is_active_hours() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Undi killer minggu ini. HANYA untuk pemilik situs (SQL Editor / service
-- role): fungsi ini mengembalikan email killer terpilih untuk dikirimi
-- undangan, jadi tidak boleh bisa dipanggil dari browser.
-- ---------------------------------------------------------------------------
create or replace function public.draw_weekly_killer()
returns table (
  week_start date,
  user_id uuid,
  email text,
  detective_name text,
  status text
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_week date := public.killer_week_start();
  v_existing public.killer_weeks%rowtype;
  v_prev_killer uuid;
  v_pick uuid;
begin
  select kw.* into v_existing
    from public.killer_weeks kw
   where kw.week_start = v_week
   for update;

  -- Sudah ada yang menerima: jangan diganti.
  if found and v_existing.status = 'accepted' then
    return query
      select kw.week_start, kw.user_id, u.email::text,
             coalesce(s.detective_name, 'Detektif'), kw.status
        from public.killer_weeks kw
        join auth.users u on u.id = kw.user_id
        left join public.scores s on s.user_id = kw.user_id
       where kw.week_start = v_week;
    return;
  end if;

  -- Undangan masih menunggu jawaban: kembalikan yang sama supaya email
  -- undangan yang sudah terkirim tetap berlaku.
  if found and v_existing.status = 'invited' then
    return query
      select kw.week_start, kw.user_id, u.email::text,
             coalesce(s.detective_name, 'Detektif'), kw.status
        from public.killer_weeks kw
        join auth.users u on u.id = kw.user_id
        left join public.scores s on s.user_id = kw.user_id
       where kw.week_start = v_week;
    return;
  end if;

  -- Belum ada undian minggu ini, atau yang terundi menolak: undi (ulang).
  select kw.user_id into v_prev_killer
    from public.killer_weeks kw
   where kw.week_start = v_week - 7;

  -- Kandidat: member yang sudah pernah mengunggah skor. Killer minggu lalu
  -- dilewati bila masih ada pilihan lain (rolling), dan yang baru saja
  -- menolak minggu ini tidak diundi lagi.
  select s.user_id into v_pick
    from public.scores s
   where (v_existing.user_id is null or s.user_id <> v_existing.user_id)
     and (v_prev_killer is null
          or s.user_id <> v_prev_killer
          or not exists (
               select 1 from public.scores s2
                where s2.user_id <> v_prev_killer
                  and (v_existing.user_id is null or s2.user_id <> v_existing.user_id)))
   order by random()
   limit 1;

  if v_pick is null then
    raise exception 'Belum ada member yang bisa diundi menjadi killer. Member harus masuk dan mengunggah progres/skor minimal sekali.';
  end if;

  insert into public.killer_weeks (week_start, user_id, status, invited_at, responded_at)
  values (v_week, v_pick, 'invited', now(), null)
  on conflict (week_start) do update
    set user_id = excluded.user_id,
        status = 'invited',
        invited_at = now(),
        responded_at = null;

  return query
    select kw.week_start, kw.user_id, u.email::text,
           coalesce(s.detective_name, 'Detektif'), kw.status
      from public.killer_weeks kw
      join auth.users u on u.id = kw.user_id
      left join public.scores s on s.user_id = kw.user_id
     where kw.week_start = v_week;
end;
$$;

revoke execute on function public.draw_weekly_killer() from public, anon, authenticated;
grant execute on function public.draw_weekly_killer() to service_role;

-- ---------------------------------------------------------------------------
-- Status killer milik pemanggil minggu ini (tidak membocorkan killer lain).
-- ---------------------------------------------------------------------------
create or replace function public.my_killer_status()
returns table (
  status text,
  week_start date,
  is_active_hours boolean,
  stolen_points integer
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_week date := public.killer_week_start();
begin
  if v_uid is null then
    raise exception 'Masuk terlebih dahulu untuk melihat status killer.';
  end if;
  return query
    select coalesce(kw.status, 'none'),
           v_week,
           public.killer_is_active_hours(),
           coalesce((select sum(ks.points)::integer
                       from public.killer_steals ks
                      where ks.week_start = v_week and ks.killer_id = v_uid), 0)
      from (select 1) as dummy
      left join public.killer_weeks kw
        on kw.week_start = v_week and kw.user_id = v_uid;
end;
$$;

revoke execute on function public.my_killer_status() from public, anon;
grant execute on function public.my_killer_status() to authenticated;

-- ---------------------------------------------------------------------------
-- Terima / tolak undangan killer minggu ini.
-- ---------------------------------------------------------------------------
create or replace function public.respond_killer_invite(accept boolean)
returns table (
  status text,
  week_start date
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_week date := public.killer_week_start();
  v_status text := case when accept then 'accepted' else 'declined' end;
begin
  if v_uid is null then
    raise exception 'Masuk terlebih dahulu untuk menjawab undangan killer.';
  end if;
  update public.killer_weeks kw
     set status = v_status, responded_at = now()
   where kw.week_start = v_week
     and kw.user_id = v_uid
     and kw.status = 'invited';
  if not found then
    raise exception 'Tidak ada undangan killer yang menunggu jawabanmu minggu ini.';
  end if;
  return query select v_status, v_week;
end;
$$;

revoke execute on function public.respond_killer_invite(boolean) from public, anon;
grant execute on function public.respond_killer_invite(boolean) to authenticated;

-- ---------------------------------------------------------------------------
-- Daftar pemain aktif (< 10 menit) selain pemanggil, beserta poin efektif.
-- ---------------------------------------------------------------------------
create or replace function public.active_players()
returns table (
  user_id uuid,
  detective_name text,
  last_seen timestamptz,
  effective_points integer
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Masuk terlebih dahulu untuk melihat pemain aktif.';
  end if;
  return query
    select pp.user_id,
           pp.detective_name,
           pp.last_seen,
           coalesce(s.points + s.points_adjustment, 0)
      from public.player_presence pp
      left join public.scores s on s.user_id = pp.user_id
     where pp.user_id <> v_uid
       and pp.last_seen > now() - interval '10 minutes'
     order by pp.last_seen desc;
end;
$$;

revoke execute on function public.active_players() from public, anon;
grant execute on function public.active_players() to authenticated;

-- ---------------------------------------------------------------------------
-- Curi poin. Semua aturan divalidasi di server; klien tidak dipercaya.
-- ---------------------------------------------------------------------------
create or replace function public.steal_points(victim uuid)
returns table (
  stolen_points integer,
  victim_name text,
  victim_effective_points integer
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_week date := public.killer_week_start();
  v_today date := (now() at time zone 'Asia/Makassar')::date;
  v_killer_status text;
  v_victim_name text;
  v_victim_effective integer;
  v_killer_exists boolean;
  v_amount integer;
begin
  if v_uid is null then
    raise exception 'Masuk terlebih dahulu.';
  end if;
  if victim is null or victim = v_uid then
    raise exception 'Killer tidak bisa mencuri poin dari dirinya sendiri.';
  end if;

  select kw.status into v_killer_status
    from public.killer_weeks kw
   where kw.week_start = v_week and kw.user_id = v_uid;
  if v_killer_status is null then
    raise exception 'Kamu bukan killer minggu ini. Killer diundi random dari member dan diundang lewat email.';
  end if;
  if v_killer_status = 'invited' then
    raise exception 'Terima undangan killer terlebih dahulu di menu Profil & online.';
  end if;
  if v_killer_status <> 'accepted' then
    raise exception 'Kamu sudah menolak undangan killer minggu ini.';
  end if;

  if not public.killer_is_active_hours() then
    raise exception 'Status killer hanya aktif pukul 20.00–05.00 WITA. Di jam biasa kamu detektif biasa seperti pemain lain.';
  end if;

  if not exists (
    select 1 from public.player_presence pp
     where pp.user_id = victim
       and pp.last_seen > now() - interval '10 minutes'
  ) then
    raise exception 'Pemain itu sedang tidak aktif. Killer hanya bisa mencuri dari pemain yang sedang aktif.';
  end if;

  if exists (
    select 1 from public.killer_steals ks
     where ks.week_start = v_week
       and ks.killer_id = v_uid
       and ks.victim_id = victim
       and ks.stolen_on = v_today
  ) then
    raise exception 'Pemain itu sudah kamu curi malam ini. Satu korban hanya bisa dicuri sekali per malam.';
  end if;

  -- Kunci kedua baris skor dengan urutan tetap agar transfer atomik dan
  -- tidak deadlock bila ada pencurian bersamaan.
  perform 1 from public.scores s
   where s.user_id in (v_uid, victim)
   order by s.user_id
   for update;

  select s.detective_name, s.points + s.points_adjustment
    into v_victim_name, v_victim_effective
    from public.scores s
   where s.user_id = victim;
  if not found then
    raise exception 'Pemain itu belum punya skor di leaderboard.';
  end if;
  if v_victim_effective <= 0 then
    raise exception 'Poin pemain itu sudah habis, tidak ada yang bisa dicuri.';
  end if;

  select exists (select 1 from public.scores s where s.user_id = v_uid)
    into v_killer_exists;
  if not v_killer_exists then
    raise exception 'Unggah progres/skormu terlebih dahulu sebelum mencuri poin.';
  end if;

  v_amount := least(10, v_victim_effective);

  begin
    insert into public.killer_steals (week_start, killer_id, victim_id, points, stolen_on)
    values (v_week, v_uid, victim, v_amount, v_today);
  exception when unique_violation then
    raise exception 'Pemain itu sudah kamu curi malam ini. Satu korban hanya bisa dicuri sekali per malam.';
  end;

  update public.scores s
     set points_adjustment = s.points_adjustment - v_amount,
         updated_at = now()
   where s.user_id = victim;
  update public.scores s
     set points_adjustment = s.points_adjustment + v_amount,
         updated_at = now()
   where s.user_id = v_uid;

  return query select v_amount, coalesce(v_victim_name, 'Detektif'),
                      v_victim_effective - v_amount;
end;
$$;

revoke execute on function public.steal_points(uuid) from public, anon;
grant execute on function public.steal_points(uuid) to authenticated;
