/* Konfigurasi publik DeadQuery.
   Untuk mengaktifkan akun, cloud save, dan leaderboard bagi semua pengunjung:
   1. Buat project Supabase dan jalankan supabase/schema.sql.
   2. Isi url dengan Project URL dan anonKey dengan anon public key.
   Anon key aman dipublikasikan selama Row Level Security aktif.
   JANGAN PERNAH menaruh service_role key di file ini. */
window.DEADQUERY_SUPABASE = {
  url: '',
  anonKey: ''
};
