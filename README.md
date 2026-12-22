# DeadQuery

Game belajar SQL bergaya detektif dalam bahasa Indonesia. Pemain menyelidiki Kasus Ruang Ganti Karang Biru FC dengan menulis query SQLite langsung di browser.

## Struktur file

```text
DeadQuery/
├── index.html            Struktur halaman
├── style.css             Seluruh tampilan
├── script.js             Seluruh logika game dan integrasi online
├── manifest.webmanifest  Manifest PWA agar bisa dipasang
├── sw.js                 Service worker mode offline
├── favicon.svg           Ikon tab browser dan pratinjau berbagi
├── icons/                Ikon PWA 192/512/maskable dan Apple touch
├── supabase/
│   └── schema.sql        Skema database akun, cloud save, leaderboard
├── tests/
│   └── run-tests.js      Tes otomatis
├── README-online.md      Panduan setup Supabase dan hosting PWA
└── README.md
```

## Cara menjalankan

Buka `index.html` di browser. Semua file harus tetap berada dalam folder yang sama.

Koneksi internet dibutuhkan pada kunjungan pertama untuk memuat Google Fonts dan mesin SQLite `sql.js` dari CDN. Jika DeadQuery dibuka dari alamat HTTPS atau localhost, service worker menyimpan app shell dan aset CDN sehingga kunjungan berikutnya bisa offline dan aplikasi bisa dipasang. Jika mesin SQL gagal dimuat, tombol Jalankan berubah menjadi **Coba muat ulang mesin SQL**.

## Progres

Progres tersimpan otomatis di browser perangkat ini. Untuk cadangan atau pindah perangkat, buka **Pengaturan** lalu gunakan:

- **Ekspor** untuk mengunduh progres sebagai file JSON.
- **Impor** untuk memulihkan progres dari file JSON hasil ekspor. Impor akan meminta konfirmasi sebelum menimpa progres saat ini.

## Babak akhir dan main ulang

Setelah quest 8 selesai, pemain masuk ke babak **Tuduhan Akhir**: memilih pelaku utama, tepat 2 kaki tangan, motif, dan tepat 3 bukti kunci. Skor deduksi maksimal 100 (pelaku utama 40, kaki tangan 30, motif 10, bukti 20) dengan empat tingkat akhir, dari **Berkas Dikembalikan** sampai **Kasus Ditutup Sempurna**. Koran penutup baru terbit setelah tuduhan dikirim, dan tuduhan yang sudah dikirim tidak bisa diubah.

Fitur gameplay lain:

- **Catatan investigasi** bisa ditulis dan diubah kapan saja, termasuk catatan umum kasus dan catatan per quest. Semuanya tersimpan otomatis.
- **Notifikasi lencana** muncul saat lencana baru terbuka, termasuk Pencatat Ulung, Deduksi Tajam, dan Deduksi Sempurna.
- **Sertifikat hasil** bisa disalin ringkasannya, dibagikan, atau diunduh sebagai PNG setelah Tuduhan Akhir terkirim.
- **Main ulang dari Sesi 1** mengulang quest kedua sesi, poin, benang merah, bukti peta, dan Tuduhan Akhir, tetapi mempertahankan catatan, pengaturan, lencana yang pernah terbuka, dan hasil terbaik.

## Sesi 2 dan fitur belajar

Setelah Tuduhan Akhir Sesi 1 terkirim, **Sesi 2: Kasus Peta yang Hilang di Museum** terbuka dengan 8 quest baru (quest 9–16) bermateri `DISTINCT`, `LIKE`, `IS NULL`, `GROUP BY` + `HAVING`, `LEFT JOIN`, `CASE`, dan CTE (`WITH`). Sesi 2 memakai tabel baru `artifacts`, `visitors`, `access_logs`, dan `loans`, lalu ditutup dengan koran penutup museum.

Fitur belajar yang tersedia di kedua sesi:

- **Editor SQL** dengan pewarnaan sintaks, autocomplete kata kunci/tabel/kolom (termasuk kolom setelah alias seperti `a.`), indentasi Tab/Shift+Tab, dan Ctrl+Space untuk memunculkan saran.
- **Pesan error SQL berbahasa Inggris** dengan saran perbaikan, misalnya tabel `victim` diarahkan ke `victims` (*Did you mean the "victims" table?*).
- **Koran Lembar Subuh edisi quest** muncul setiap quest selesai, lengkap dengan judul berita, nama detektif, bukti kritis, dan rekap konsep. Koran edisi khusus tetap terbit saat kasus selesai. dan **Glosarium SQL** yang bisa dicari.
- **Riwayat query** 30 terakhir dari quest dan latihan bebas, bisa dimuat kembali ke editor.
- **Latihan bebas (sandbox)** untuk mencoba query SELECT terhadap semua tabel tanpa dinilai dan tanpa memengaruhi poin atau Sang Pengintai.

## Profil, online, dan PWA

Menu **Profil & online** di panel Arsip berisi:

- **Profil detektif** — nama dan lencana yang tampil di dasbor, sertifikat, dan leaderboard.
- **Akun Supabase** — daftar/masuk dengan email untuk mengaktifkan cloud save dan leaderboard antar-pemain. Backend memakai project Supabase milikmu sendiri; ikuti `README-online.md` dan jalankan `supabase/schema.sql` sebelum menempel Project URL dan anon public key.
- **Cloud save** — unggah/unduh progres manual atau sinkronisasi otomatis setelah progres berubah. Progres cloud hanya bisa diakses pemilik akun melalui Row Level Security.
- **Leaderboard antar-pemain** — skor publik diurutkan dari poin quest lalu skor deduksi. Tanpa konfigurasi server, leaderboard menampilkan skor lokal.
- **Pasang aplikasi** — PWA bisa dipasang dari browser setelah dibuka melalui HTTPS/localhost, lalu dimainkan offline setelah kunjungan pertama.

## Peringatan konten

Kasus dan tokoh bersifat fiktif. Sang Pengintai aktif pukul 20.00–05.00 WITA dan dapat memunculkan jumpscare, kilatan layar, suara keras, serta getaran. Saat pertama masuk, pemain dapat memilih untuk mematikan jumpscare dan suara. Pengaturan ini bisa diubah lagi di **Pengaturan**.

## Tes otomatis

Membutuhkan Node.js 22.5 atau lebih baru:

```bash
node tests/run-tests.js
```

Tes memeriksa 16 kunci jawaban quest terhadap database kasus, fungsi penilaian query, kelengkapan papan investigasi, pemetaan benang merah, konsistensi cerita, sanitasi status untuk ekspor/impor, skor Tuduhan Akhir, highlight/autocomplete/error editor, manifest/service worker/ikon PWA, skema Supabase, dan keberadaan fitur fondasi, gameplay, belajar, serta online.

## Catatan publikasi

Metadata Open Graph dan Twitter sudah terpasang. Saat game dipublikasikan di domain sendiri, ganti nilai `og:image` dan `twitter:image` di `index.html` dari `favicon.svg` menjadi URL absolut gambar pratinjau di domain tersebut agar pratinjau tautan tampil sempurna di semua platform.
