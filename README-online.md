# DeadQuery Online & PWA — Panduan Setup

Paket Online/PWA menambahkan profil detektif, akun, cloud save, leaderboard antar-pemain, dan mode offline yang bisa dipasang. Backend yang dipakai adalah **Supabase** (gratis untuk skala kecil). Tanpa backend pun game tetap berjalan penuh dalam mode lokal.

## 1. Buat project Supabase

1. Buka <https://supabase.com>, daftar/masuk, lalu **New project**.
2. Beri nama, misalnya `deadquery`, pilih region terdekat (misalnya Singapore), dan buat kata sandi database. Simpan kata sandi itu di tempat aman; game tidak membutuhkannya.
3. Tunggu project selesai dibuat.

## 2. Jalankan skema database

1. Di dashboard Supabase, buka **SQL Editor**.
2. Buka file `supabase/schema.sql` dari folder DeadQuery, salin seluruh isinya, tempel ke SQL Editor.
3. Klik **Run**. Skema membuat tiga tabel:
   - `profiles` — nama dan lencana detektif, hanya bisa diakses pemiliknya.
   - `progress` — cloud save progres lengkap, hanya bisa diakses pemiliknya.
   - `scores` — skor leaderboard, publik untuk dibaca, hanya pemilik yang bisa menulis skornya.
4. Semua tabel memakai **Row Level Security (RLS)**, jadi pemain tidak bisa membaca atau mengubah progres pemain lain.

## 3. Ambil Project URL dan publishable key

1. Di dashboard Supabase, buka **Settings → API Keys**.
2. Salin **Project URL**, bentuknya `https://xxxx.supabase.co`.
3. Salin **publishable key** yang diawali `sb_publishable_`. (Project lama mungkin masih menampilkan **anon public key** lama berbentuk JWT `eyJ...`; keduanya didukung game.)
4. **Jangan pernah** memakai atau membagikan **secret key** (`sb_secret_...`) atau `service_role` key lama di game/browser. Kunci itu melewati semua RLS.

## 4. Hubungkan dari dalam game

Untuk situs publik, isi konfigurasi sekali di file `config.js` sebelum deploy, supaya semua pengunjung langsung bisa daftar/masuk tanpa menempel kunci sendiri:

```js
window.DEADQUERY_SUPABASE = {
  url: 'https://xxxx.supabase.co',
  publishableKey: 'sb_publishable_...'
};
```

Publishable key aman dipublikasikan selama RLS dari `supabase/schema.sql` aktif. Jangan pernah menaruh secret key / `service_role` key di `config.js`.

Untuk pengujian pribadi, konfigurasi juga bisa ditempel dari dalam game:

1. Buka DeadQuery, masuk ke ruang investigasi, lalu klik **Profil & online** di panel Arsip.
2. Isi nama detektif dan lencana profil, lalu **Simpan profil**.
3. Tempel Project URL dan publishable key, lalu **Simpan konfigurasi server**. Konfigurasi dari dalam game hanya tersimpan di browser itu dan menimpa `config.js`.
4. Isi email dan kata sandi, lalu **Daftar** untuk akun baru atau **Masuk** untuk akun lama. Tombol **Lupa kata sandi** mengirim tautan reset email; pastikan alamat situs Vercel ditambahkan ke **Authentication → URL Configuration → Redirect URLs** di Supabase agar tautan reset kembali ke DeadQuery.
   - Jika konfirmasi email aktif di Supabase, periksa email untuk tautan konfirmasi sebelum masuk. Untuk pengujian cepat, konfirmasi email bisa dimatikan di **Authentication → Providers → Email → Confirm email** (tidak disarankan untuk publik).
5. Setelah masuk, game memeriksa progres cloud:
   - Jika ada progres cloud, kamu ditanya mau mengunduhnya atau mengunggah progres lokal.
   - Jika belum ada, progres lokal langsung diunggah.
6. Aktifkan **Sinkronisasi otomatis** agar progres terunggah beberapa detik setelah berubah. Tombol **Unggah/Unduh progres** tetap tersedia untuk sinkronisasi manual.
7. Buka **Leaderboard** untuk melihat peringkat antar-pemain. Skor terunggah bersamaan dengan cloud save.

Konfigurasi server dan sesi masuk tersimpan hanya di browser perangkat itu. Ekspor progres JSON tidak ikut membawa kata sandi, token, atau publishable key.

## 5. Pasang sebagai aplikasi (PWA) dan mode offline

PWA membutuhkan alamat **HTTPS** atau `localhost`. Membuka `index.html` langsung dari file (`file://`) tetap bisa bermain, tetapi service worker dan tombol pasang tidak aktif.

Pilihan hosting gratis yang cocok untuk folder statis ini:

- **Vercel** — pilihan yang sudah disiapkan konfigurasinya (`vercel.json` dan `.vercelignore`):
  1. Unggah isi folder `DeadQuery` ke repository GitHub/GitLab/Bitbucket, atau deploy dari komputer dengan Vercel CLI (`vercel --prod` di dalam folder `DeadQuery`).
  2. Di Vercel, **Add New → Project**, lalu impor repository itu.
  3. Jika `index.html` tidak berada di root repository, set **Root Directory** ke folder `DeadQuery`.
  4. **Framework Preset: Other**, **Build Command: kosong**, **Output Directory: kosong** (atau `.`).
  5. Klik **Deploy**. DeadQuery langsung mendapat alamat HTTPS `*.vercel.app`, dan PWA/offline aktif dari alamat itu.
  6. Vercel hanya meng-hosting file game. Akun, cloud save, dan leaderboard tetap memakai Supabase seperti langkah 1–4 di atas.
- **Netlify Drop** — seret folder `DeadQuery` ke <https://app.netlify.com/drop>.
- **GitHub Pages** — unggah isi folder ke repository lalu aktifkan Pages.

Setelah dibuka dari HTTPS:

1. Klik **Pasang aplikasi** di panel Arsip atau menu browser → **Pasang aplikasi** (Chrome/Edge/Android). Di iPhone/iPad: **Bagikan → Tambahkan ke Layar Utama**.
2. Buka DeadQuery sekali saat online agar app shell, ikon, font, dan mesin SQL (sql.js) tersimpan di cache.
3. Setelah itu game bisa dibuka dan dimainkan offline. Progres tetap tersimpan lokal; cloud save dan leaderboard menunggu koneksi kembali.

## Catatan keamanan dan batasan

- Publishable key memang dirancang untuk dipakai di browser. Keamanan data dijaga oleh RLS di `supabase/schema.sql`, bukan oleh kerahasiaan publishable key.
- Skor leaderboard dikirim dari browser pemain, jadi pemain yang sangat niat masih bisa memalsukan skornya sendiri. Untuk kompetisi serius, tambahkan validasi server (misalnya Supabase Edge Function yang menghitung ulang skor dari progres) sebelum menerima skor.
- Cloud save memakai strategi “yang terakhir diunggah menang”. Jika bermain bergantian di dua perangkat, unduh progres cloud sebelum melanjutkan di perangkat lain.
- Hapus akun dan datanya bisa dilakukan dari dashboard Supabase (**Authentication → Users**); baris profil, progres, dan skor ikut terhapus karena `on delete cascade`.
