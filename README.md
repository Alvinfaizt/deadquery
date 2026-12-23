# DeadQuery

**Game belajar SQL bergaya detektif dalam bahasa Indonesia.** Setiap kasus diselesaikan bukan dengan memilih jawaban, melainkan dengan menulis query SQLite sungguhan langsung di browser — memeriksa korban, tersangka, lokasi, dan barang bukti sampai rantai kejadiannya terbukti.

> Status: tayang publik di https://deadquery.vercel.app. Pemain wajib login dengan Google atau email; akun, cloud save, username, leaderboard, Killer Mingguan, dan pengaturan admin aktif melalui Supabase.

## Kasus yang tersedia

### Sesi 1 — Ruang Ganti Karang Biru FC
Dua orang ditemukan tewas di lingkungan klub sepak bola. Selidiki 8 quest, susun papan investigasi, lalu tutup kasus melalui babak **Tuduhan Akhir**: memilih pelaku utama, dua kaki tangan, motif, dan tiga bukti kunci dengan skor deduksi maksimal 100.

### Sesi 2 — Peta yang Hilang di Museum
Terbuka setelah Tuduhan Akhir Sesi 1 terkirim. Delapan quest baru (9–16) menelusuri artefak, pengunjung, log akses, dan peminjaman untuk menemukan nama di balik peta yang hilang.

## Materi SQL

| Sesi | Konsep |
| --- | --- |
| 1 | `SELECT`, `WHERE`, `LENGTH` / `COALESCE`, `JOIN`, `GROUP BY`, `ORDER BY` / `LIMIT`, subquery |
| 2 | `DISTINCT`, `LIKE`, `IS NULL`, `GROUP BY` + `HAVING`, `LEFT JOIN`, `CASE`, CTE (`WITH`) |

## Fitur

- **Editor SQL** full kanan dengan nomor baris, pewarnaan sintaks merah/putih, autocomplete dekat kursor untuk kata kunci/tabel/kolom/fungsi, indentasi Tab/Shift+Tab, Ctrl+Space, serta paste & cut dinonaktifkan.
- **Pesan error SQL berbahasa Inggris** dengan saran perbaikan, misalnya tabel `victim` diarahkan ke `victims`.
- **Koran Lembar Subuh** terbit setiap quest selesai, plus edisi khusus saat kasus ditutup.
- **Papan investigasi** dengan benang merah yang hanya terbuka dari jawaban query yang benar.
- **Catatan investigasi** umum dan per quest, tersimpan otomatis dan dapat diedit kapan saja.
- **Koleksi Prestasi, Bestiari kesalahan query, pangkat detektif, dan sertifikat hasil** (salin, bagikan, atau unduh PNG).
- **Glosarium SQL** yang dapat dicari, rekap konsep per quest, riwayat 30 query terakhir, dan **latihan bebas (sandbox)** tanpa penilaian.
- **Pengaturan khusus admin** untuk Sang Pengintai, bunyi, jumpscare, ekspor/impor, dan reset progres. Player tidak dapat mengubah pengaturan.
- **PWA** — dapat dipasang dan dimainkan offline setelah kunjungan pertama melalui HTTPS atau localhost.
- **Akun wajib login** — Google atau email + kata sandi, username unik, cloud save otomatis, profil sidebar kanan, dan leaderboard polaroid antar-pemain melalui Supabase.
- **Killer Mingguan** — satu member diundi tiap minggu, menerima undangan email, dan hanya pukul 20.00–05.00 WITA dapat mencuri 10 poin pemain aktif.
- **Mode malam & jumpscare** — tema CCTV merah pukul 20.00–05.00 WITA, bel untuk pemain login, suara seram random, dan jumpscare saat query salah (pasti muncul setelah salah 3 kali).

## Teknologi

- HTML, CSS, dan JavaScript vanilla — tanpa framework dan tanpa proses build.
- [sql.js](https://sql.js.org/) (SQLite yang dikompilasi ke WebAssembly) dijalankan sepenuhnya di browser.
- [Supabase](https://supabase.com/) (opsional) untuk autentikasi, cloud save, dan leaderboard, dilindungi Row Level Security.
- [Vercel](https://vercel.com/) (opsional) untuk hosting statis HTTPS.

## Menjalankan secara lokal

Buka `index.html` di browser. Semua file harus tetap berada dalam folder yang sama.

Koneksi internet dibutuhkan pada kunjungan pertama untuk memuat Google Fonts dan mesin SQLite `sql.js` dari CDN. Jika dibuka dari alamat HTTPS atau localhost, service worker menyimpan app shell dan aset CDN sehingga kunjungan berikutnya bisa offline dan aplikasi bisa dipasang.

## Deploy ke Vercel

DeadQuery adalah situs statis, jadi tidak memerlukan build:

1. Impor repository ini ke Vercel.
2. **Root Directory:** `./` (folder yang berisi `index.html`).
3. **Framework Preset:** Other.
4. **Build Command:** kosong. **Output Directory:** kosong atau `.`.
5. Klik **Deploy**.

Konfigurasi header service worker dan manifest PWA sudah disiapkan di `vercel.json`.

## Mengaktifkan fitur online (opsional)

Versi publik memakai Supabase. Untuk membuat salinan sendiri dengan backend baru:

1. Buat project di [supabase.com](https://supabase.com).
2. Jalankan isi `supabase/schema.sql` di SQL Editor Supabase.
3. Isi `url` dan `publishableKey` di `config.js` dengan Project URL dan publishable key (`sb_publishable_...`) dari Settings → API Keys.
4. Deploy ulang.

Publishable key aman dipublikasikan selama Row Level Security aktif. **Jangan pernah** menaruh secret key / `service_role` key di `config.js` atau file frontend mana pun. Panduan lengkap ada di `README-online.md`.

## Struktur proyek

```text
DeadQuery/
├── index.html            Struktur halaman
├── style.css             Seluruh tampilan
├── script.js             Logika game dan integrasi online
├── config.js             Konfigurasi publik Supabase (opsional)
├── manifest.webmanifest  Manifest PWA
├── sw.js                 Service worker mode offline
├── favicon.svg           Ikon tab browser dan pratinjau berbagi
├── icons/                Ikon PWA 192/512/maskable dan Apple touch
├── vercel.json           Konfigurasi hosting Vercel
├── supabase/
│   └── schema.sql        Skema akun, cloud save, dan leaderboard
├── tests/
│   └── run-tests.js      Tes otomatis
├── README-online.md      Panduan Supabase dan hosting
└── README.md
```

## Tes otomatis

Membutuhkan Node.js 22.5 atau lebih baru:

```bash
node tests/run-tests.js
```

Tes memeriksa 16 kunci jawaban quest terhadap database kasus, penilaian query, kelengkapan papan investigasi, pemetaan benang merah, konsistensi cerita, sanitasi ekspor/impor, skor Tuduhan Akhir, editor SQL, PWA, skema Supabase, dan keberadaan fitur utama.

## Peringatan konten

Kasus dan tokoh bersifat fiktif. Sang Pengintai aktif pukul 20.00–05.00 WITA dan dapat memunculkan jumpscare, kilatan layar, suara keras, serta getaran. Saat pertama masuk, pemain dapat memilih untuk mematikan jumpscare dan suara; pengaturan ini dapat diubah lagi di **Pengaturan**.
