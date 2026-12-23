(function(){
'use strict';

/* ---------- Data kasus ---------- */
const SEED=`
CREATE TABLE victims(id INTEGER PRIMARY KEY, name TEXT, role TEXT, age INTEGER, status TEXT, found_location_id INTEGER, found_at TEXT);
CREATE TABLE suspects(id INTEGER PRIMARY KEY, name TEXT, role TEXT, is_insider INTEGER, alibi_verified INTEGER, last_seen_location_id INTEGER, motive TEXT);
CREATE TABLE locations(id INTEGER PRIMARY KEY, name TEXT, area TEXT, cctv_available INTEGER, is_crime_scene INTEGER);
CREATE TABLE evidence(id INTEGER PRIMARY KEY, item TEXT, location_id INTEGER, linked_to_suspect_id INTEGER, critical_clue TEXT, weight_gram INTEGER);
INSERT INTO locations VALUES
 (1,'Ruang Ganti Utama','Gedung Tim',0,1),
 (2,'Lorong Servis','Gedung Tim',1,0),
 (3,'Dapur Katering','Gedung Layanan',1,0),
 (4,'Ruang Medis','Gedung Tim',0,0),
 (5,'Lapangan Latihan','Lapangan',1,0),
 (6,'Parkiran Staf','Luar Area',1,0),
 (7,'Ruang Manajemen','Gedung Kantor',0,0),
 (8,'Ruang Ganti Tamu','Gedung Tim',1,0);
INSERT INTO victims VALUES
 (1,'Bram Santoso','Pelatih Kepala',52,'Meninggal',1,'2026-03-14 21:40'),
 (2,'Gilang Mahendra','Asisten Pelatih',34,'Selamat',4,'2026-03-14 21:55');
INSERT INTO suspects VALUES
 (1,'Rendra Wibisono','Manajer Klub',1,0,7,'Berselisih soal kontrak'),
 (2,'Sinta Ambarwati','Dokter Tim',1,1,4,'Dipecat bulan lalu'),
 (3,'Tomi Ardiansyah','Kapten Tim',1,0,1,'Dicoret dari susunan pemain'),
 (4,'Lukas Handoko','Koki Katering',0,0,3,'Utang kepada korban'),
 (5,'Mira Kusuma','Jurnalis Olahraga',0,1,6,'Berita eksklusif'),
 (6,'Yoga Prasetya','Petugas Kebersihan',0,0,2,'Dipecat tanpa pesangon'),
 (7,'Hendra Basuki','Ofisial Pertandingan',1,0,2,'Utang taruhan');
INSERT INTO evidence VALUES
 (1,'Botol minum klub',1,3,'Residu putih di dasar botol',650),
 (2,'Sarung tangan lateks',1,4,NULL,40),
 (3,'Catatan jadwal minum',1,1,'Jadwal minum pelatih ditulis tangan',15),
 (4,'Kunci lemari nomor 12',1,3,NULL,25),
 (5,'Bungkus serbuk putih',3,4,'Serbuk sama dengan residu botol',8),
 (6,'Rekaman telepon manajer',7,1,NULL,120),
 (7,'Jejak sepatu berlumpur',2,7,'Pola sol cocok sepatu ofisial',900),
 (8,'Termos kosong',1,NULL,NULL,430),
 (9,'Tutup botol retak',1,NULL,'Retak karena dibuka paksa',5),
 (10,'Handuk bernoda',4,2,NULL,310);
CREATE TABLE artifacts(id INTEGER PRIMARY KEY, name TEXT, category TEXT, rarity TEXT, display_room TEXT, insured_value INTEGER);
CREATE TABLE visitors(id INTEGER PRIMARY KEY, name TEXT, member_type TEXT, visit_date TEXT);
CREATE TABLE access_logs(id INTEGER PRIMARY KEY, visitor_id INTEGER, room TEXT, accessed_at TEXT, granted INTEGER);
CREATE TABLE loans(id INTEGER PRIMARY KEY, artifact_id INTEGER, borrower TEXT, loan_date TEXT, return_date TEXT, status TEXT);
INSERT INTO artifacts VALUES
 (1,'Kris Pusaka Karang Biru','Senjata','Langka','Ruang Senjata',750),
 (2,'Peta Pelabuhan Kuno','Dokumen','Langka','Ruang Arsip',620),
 (3,'Mahkota Perak Pesisir','Perhiasan','Langka','Ruang Perhiasan',900),
 (4,'Kain Tenun Nelayan','Tekstil','Umum','Ruang Tekstil',120),
 (5,'Guci Dinasti Pesisir','Keramik','Berharga','Ruang Keramik',340),
 (6,'Surat Perjanjian Dagang 1897','Dokumen','Berharga','Ruang Arsip',410),
 (7,'Kris Latihan Tari','Senjata','Umum','Ruang Senjata',80),
 (8,'Kalung Mutiara Karang','Perhiasan','Berharga','Ruang Perhiasan',280);
INSERT INTO visitors VALUES
 (1,'Dimas Prawira','Peneliti','2026-04-02'),
 (2,'Ayu Lestari','Anggota','2026-04-02'),
 (3,'Bimo Aditama','Umum','2026-04-02'),
 (4,'Citra Nadia','Kurator Tamu','2026-04-02'),
 (5,'Eko Saputra','Umum','2026-04-02'),
 (6,'Farah Zahra','Anggota','2026-04-02');
INSERT INTO access_logs VALUES
 (1,1,'Ruang Arsip','2026-04-02 21:10',1),
 (2,1,'Ruang Arsip','2026-04-02 22:15',1),
 (3,1,'Ruang Arsip','2026-04-02 22:40',1),
 (4,1,'Ruang Arsip','2026-04-02 23:05',0),
 (5,2,'Ruang Tekstil','2026-04-02 19:20',1),
 (6,3,'Ruang Senjata','2026-04-02 20:05',0),
 (7,3,'Ruang Senjata','2026-04-02 20:12',0),
 (8,4,'Ruang Keramik','2026-04-02 21:30',1),
 (9,4,'Ruang Arsip','2026-04-02 21:45',1),
 (10,5,'Ruang Arsip','2026-04-02 22:20',0),
 (11,5,'Ruang Arsip','2026-04-02 22:35',0),
 (12,6,'Ruang Perhiasan','2026-04-02 19:50',1),
 (13,6,'Ruang Arsip','2026-04-02 20:15',0);
INSERT INTO loans VALUES
 (1,2,'Dimas Prawira','2026-04-02',NULL,'Dipinjam'),
 (2,4,'Ayu Lestari','2026-04-01','2026-04-05','Dikembalikan'),
 (3,5,'Citra Nadia','2026-04-02',NULL,'Dipinjam'),
 (4,6,'Farah Zahra','2026-03-30','2026-04-03','Dikembalikan');
`;

const QUESTS=[
 {id:1,title:'Siapa korbannya?',points:100,concept:'SELECT',ordered:false,
  story:'Pukul 21.40, penjaga stadion menemukan Pelatih Kepala Karang Biru FC tergeletak di Ruang Ganti Utama. Dokter menduga keracunan. Lima belas menit kemudian, seorang asisten pelatih ikut ditemukan lemas. Sebelum menyusun daftar tersangka, kamu harus tahu persis siapa saja korbannya.',
  task:'Tampilkan nama, jabatan, dan status dari semua korban di tabel victims.',
  key:'SELECT name, role, status FROM victims',
  hints:['Semua yang kamu butuhkan ada di satu tabel: <code>victims</code>.','Bentuk dasarnya <code>SELECT kolom1, kolom2 FROM nama_tabel</code>.','<code>SELECT name, role, status FROM victims</code>']},
 {id:2,title:'Orang dalam klub',points:100,concept:'WHERE',ordered:false,
  story:'Pintu ruang ganti hanya bisa dibuka dengan kartu akses klub. Polisi curiga pelakunya orang dalam. Kamu perlu daftar tersangka yang memang bagian dari klub, ditandai is_insider bernilai 1.',
  task:'Tampilkan nama dan jabatan semua tersangka yang is_insider = 1.',
  key:'SELECT name, role FROM suspects WHERE is_insider = 1',
  hints:['Saring baris dengan <code>WHERE</code> setelah nama tabel.','Nilai 1 berarti ya, jadi syaratnya <code>is_insider = 1</code>.','<code>SELECT name, role FROM suspects WHERE is_insider = 1</code>']},
 {id:3,title:'Mata yang tertutup',points:150,concept:'WHERE + 2 kolom',ordered:false,
  story:'Kalau ada kamera di ruang ganti, kasus ini selesai dalam semalam. Tapi pengelola stadion bilang sistem CCTV sedang bermasalah. Cek sendiri status CCTV di tempat kejadian perkara.',
  task:'Tampilkan name dan cctv_available dari lokasi yang is_crime_scene = 1.',
  key:'SELECT name, cctv_available FROM locations WHERE is_crime_scene = 1',
  hints:['Tabel yang dipakai adalah <code>locations</code>.','Sebutkan dua kolom dipisah koma, lalu saring dengan <code>WHERE is_crime_scene = 1</code>.','<code>SELECT name, cctv_available FROM locations WHERE is_crime_scene = 1</code>']},
 {id:4,title:'Bukti di ruang ganti',points:150,concept:'WHERE + LENGTH + COALESCE',ordered:false,
  story:'Tim forensik mengumpulkan beberapa barang dari Ruang Ganti Utama (location_id = 1). Tidak semuanya punya catatan petunjuk. Buat daftar ringkas untuk berkas kasus: nama barang, panjang namanya, dan petunjuk kritis dengan teks pengganti bila kosong.',
  task:'Untuk bukti dengan location_id = 1, tampilkan item, LENGTH(item) dengan alias panjang_nama, dan critical_clue dengan alias petunjuk. Jika critical_clue NULL, isi dengan teks Belum ada petunjuk.',
  key:"SELECT item, LENGTH(item) AS panjang_nama, COALESCE(critical_clue, 'Belum ada petunjuk') AS petunjuk FROM evidence WHERE location_id = 1",
  hints:['<code>LENGTH(kolom)</code> menghitung jumlah karakter, <code>COALESCE(kolom, pengganti)</code> mengganti NULL.','Beri alias dengan <code>AS</code>, misalnya <code>LENGTH(item) AS panjang_nama</code>.','<code>SELECT item, LENGTH(item) AS panjang_nama, COALESCE(critical_clue, \'Belum ada petunjuk\') AS petunjuk FROM evidence WHERE location_id = 1</code>']},
 {id:5,title:'Barang milik siapa?',points:200,concept:'JOIN',ordered:false,
  story:'Setiap barang bukti bisa dikaitkan ke seorang tersangka lewat linked_to_suspect_id. Tapi tabel evidence hanya menyimpan nomor, bukan nama. Gabungkan dua tabel agar berkas kasus memuat nama tersangka di samping barang buktinya.',
  task:'Tampilkan nama tersangka dengan alias tersangka dan nama barang bukti dengan alias barang_bukti, hanya untuk bukti yang terhubung ke tersangka.',
  key:'SELECT s.name AS tersangka, e.item AS barang_bukti FROM evidence e JOIN suspects s ON e.linked_to_suspect_id = s.id',
  hints:['Gabungkan <code>evidence</code> dan <code>suspects</code> dengan <code>JOIN</code>.','Kunci penghubungnya <code>evidence.linked_to_suspect_id = suspects.id</code>.','<code>SELECT s.name AS tersangka, e.item AS barang_bukti FROM evidence e JOIN suspects s ON e.linked_to_suspect_id = s.id</code>']},
 {id:6,title:'Titik panas',points:200,concept:'JOIN + GROUP BY',ordered:false,
  story:'Kapten polisi ingin tahu di mana bukti paling banyak menumpuk. Hitung jumlah barang bukti di tiap lokasi, lengkap dengan nama lokasinya, bukan hanya nomor.',
  task:'Tampilkan nama lokasi dengan alias lokasi dan jumlah barang bukti dengan alias jumlah_bukti. Hanya lokasi yang punya bukti.',
  key:'SELECT l.name AS lokasi, COUNT(e.id) AS jumlah_bukti FROM locations l JOIN evidence e ON e.location_id = l.id GROUP BY l.name',
  hints:['Gabungkan <code>locations</code> dan <code>evidence</code> lewat <code>location_id</code>.','Fungsi <code>COUNT()</code> butuh <code>GROUP BY</code> pada kolom yang tidak dihitung.','<code>SELECT l.name AS lokasi, COUNT(e.id) AS jumlah_bukti FROM locations l JOIN evidence e ON e.location_id = l.id GROUP BY l.name</code>']},
 {id:7,title:'Tiga yang terberat',points:250,concept:'ORDER BY + LIMIT',ordered:true,
  story:'Laboratorium hanya sanggup memeriksa tiga barang malam ini. Pilih tiga barang bukti terberat, urut dari yang paling berat. Urutan baris ikut dinilai.',
  task:'Tampilkan item dan weight_gram dari tiga barang bukti terberat, dari berat terbesar ke terkecil.',
  key:'SELECT item, weight_gram FROM evidence ORDER BY weight_gram DESC LIMIT 3',
  hints:['Urutkan dengan <code>ORDER BY</code>, dan arah terbesar dulu memakai <code>DESC</code>.','Batasi jumlah baris dengan <code>LIMIT</code> di akhir query.','<code>SELECT item, weight_gram FROM evidence ORDER BY weight_gram DESC LIMIT 3</code>']},
 {id:8,title:'Titik buta kamera',points:300,concept:'Subquery',ordered:false,
  story:'Pelaku pasti tahu di mana kamera tidak menjangkau. Cari tersangka yang alibinya belum terverifikasi (alibi_verified = 0) dan terakhir terlihat di lokasi tanpa CCTV. Daftar lokasi tanpa CCTV harus diambil lewat subquery.',
  task:'Tampilkan name dan role tersangka dengan alibi_verified = 0 yang last_seen_location_id-nya ada di dalam hasil subquery lokasi dengan cctv_available = 0.',
  key:'SELECT name, role FROM suspects WHERE alibi_verified = 0 AND last_seen_location_id IN (SELECT id FROM locations WHERE cctv_available = 0)',
  hints:['Tulis dulu query kecil: <code>SELECT id FROM locations WHERE cctv_available = 0</code>.','Pasang query itu di dalam kurung setelah <code>IN</code>.','<code>SELECT name, role FROM suspects WHERE alibi_verified = 0 AND last_seen_location_id IN (SELECT id FROM locations WHERE cctv_available = 0)</code>']},
 {id:9,title:'Kategori di museum',points:150,concept:'DISTINCT',ordered:false,
  story:'Berkas baru: Peta Pelabuhan Kuno hilang dari Museum Sejarah Karang Biru pada malam 2 April 2026. Kurator memintamu memetakan koleksi museum lebih dulu. Beberapa artefak berbagi kategori yang sama, jadi daftar kategorinya tidak boleh berulang.',
  task:'Tampilkan kategori artefak yang unik dari tabel artifacts, dengan alias kategori.',
  key:'SELECT DISTINCT category AS kategori FROM artifacts',
  hints:['Kata kunci <code>DISTINCT</code> membuang baris yang berulang.','Letakkan <code>DISTINCT</code> tepat setelah <code>SELECT</code>.','<code>SELECT DISTINCT category AS kategori FROM artifacts</code>']},
 {id:10,title:'Jejak nama kris',points:150,concept:'LIKE',ordered:false,
  story:'Saksi malam itu mengaku melihat benda berkilau mirip kris di lorong museum. Kamu perlu memeriksa semua artefak yang namanya mengandung kata Kris, termasuk yang mungkin hanya alat latihan.',
  task:'Tampilkan name dan category artefak yang namanya mengandung kata Kris.',
  key:"SELECT name, category FROM artifacts WHERE name LIKE '%Kris%'",
  hints:['<code>LIKE</code> mencari pola teks, dan tanda <code>%</code> berarti karakter apa pun.','Pola mengandung kata ditulis <code>\'%Kris%\'</code>.','<code>SELECT name, category FROM artifacts WHERE name LIKE \'%Kris%\'</code>']},
 {id:11,title:'Pinjaman yang belum kembali',points:200,concept:'IS NULL',ordered:false,
  story:'Buku pinjaman museum menunjukkan beberapa artefak keluar dari ruang pamer. Yang belum kembali ditandai tanggal pengembalian yang kosong. Di SQL, kosong seperti itu bukan angka nol dan bukan teks kosong.',
  task:'Tampilkan artifact_id, borrower, dan loan_date dari pinjaman yang return_date-nya NULL.',
  key:'SELECT artifact_id, borrower, loan_date FROM loans WHERE return_date IS NULL',
  hints:['Nilai kosong diuji dengan <code>IS NULL</code>, bukan <code>= NULL</code>.','Saring tabel <code>loans</code> pada kolom <code>return_date</code>.','<code>SELECT artifact_id, borrower, loan_date FROM loans WHERE return_date IS NULL</code>']},
 {id:12,title:'Pintu yang sering menolak',points:250,concept:'GROUP BY + HAVING',ordered:false,
  story:'Sistem akses museum mencatat setiap percobaan masuk ruangan, termasuk yang ditolak. Ruangan yang berkali-kali menolak orang pada malam kejadian patut dicurigai sebagai titik perhatian pelaku.',
  task:'Tampilkan room dan jumlah akses ditolak dengan alias jumlah_ditolak, hanya untuk ruangan dengan minimal 2 akses ditolak (granted = 0).',
  key:'SELECT room, COUNT(*) AS jumlah_ditolak FROM access_logs WHERE granted = 0 GROUP BY room HAVING COUNT(*) >= 2',
  hints:['Saring dulu yang ditolak dengan <code>WHERE granted = 0</code>, lalu kelompokkan per <code>room</code>.','Syarat untuk hasil kelompok memakai <code>HAVING</code>, bukan <code>WHERE</code>.','<code>SELECT room, COUNT(*) AS jumlah_ditolak FROM access_logs WHERE granted = 0 GROUP BY room HAVING COUNT(*) &gt;= 2</code>']},
 {id:13,title:'Semua artefak, ada atau tidak ada pinjaman',points:300,concept:'LEFT JOIN',ordered:false,
  story:'Kurator ingin daftar lengkap koleksi beserta status pinjamannya. Artefak yang tidak pernah dipinjam tidak boleh hilang dari daftar hanya karena tidak punya baris di tabel loans.',
  task:'Tampilkan nama artefak dengan alias artefak dan status pinjaman dengan alias status_pinjaman untuk semua artefak, termasuk yang tidak punya pinjaman.',
  key:'SELECT a.name AS artefak, l.status AS status_pinjaman FROM artifacts a LEFT JOIN loans l ON l.artifact_id = a.id',
  hints:['<code>LEFT JOIN</code> mempertahankan semua baris tabel kiri, yaitu <code>artifacts</code>.','Pasangan yang tidak ditemukan akan menghasilkan NULL pada kolom <code>loans</code>.','<code>SELECT a.name AS artefak, l.status AS status_pinjaman FROM artifacts a LEFT JOIN loans l ON l.artifact_id = a.id</code>']},
 {id:14,title:'Kelas nilai asuransi',points:300,concept:'CASE',ordered:false,
  story:'Perusahaan asuransi meminta museum mengelompokkan artefak menurut nilai pertanggungannya. Artefak bernilai 500 ke atas masuk kelas tertinggi, 200 ke atas kelas menengah, dan sisanya kelas standar.',
  task:'Tampilkan name, insured_value, dan kelas dengan aturan: nilai >= 500 menjadi Sangat berharga, nilai >= 200 menjadi Berharga, selain itu Standar.',
  key:"SELECT name, insured_value, CASE WHEN insured_value >= 500 THEN 'Sangat berharga' WHEN insured_value >= 200 THEN 'Berharga' ELSE 'Standar' END AS kelas FROM artifacts",
  hints:['<code>CASE WHEN kondisi THEN hasil ... ELSE hasil END</code> membuat kolom baru berdasarkan syarat.','Urutkan syarat dari nilai terbesar agar kelas tertinggi tertangkap lebih dulu.','<code>SELECT name, insured_value, CASE WHEN insured_value &gt;= 500 THEN \'Sangat berharga\' WHEN insured_value &gt;= 200 THEN \'Berharga\' ELSE \'Standar\' END AS kelas FROM artifacts</code>']},
 {id:15,title:'Pengunjung tengah malam',points:350,concept:'CTE (WITH)',ordered:false,
  story:'Museum tutup pukul 22.00, tetapi catatan akses menunjukkan ada yang masih berkeliaran sesudahnya. Susun dulu daftar pengunjung yang mengakses ruangan pada atau setelah pukul 22.00, lalu saring yang melakukannya minimal dua kali.',
  task:'Dengan CTE, tampilkan name pengunjung dan jumlah_akses untuk pengunjung yang mengakses pada atau setelah 2026-04-02 22:00 minimal 2 kali.',
  key:"WITH akses_malam AS (SELECT visitor_id, COUNT(*) AS jumlah_akses FROM access_logs WHERE accessed_at >= '2026-04-02 22:00' GROUP BY visitor_id) SELECT v.name, a.jumlah_akses FROM akses_malam a JOIN visitors v ON v.id = a.visitor_id WHERE a.jumlah_akses >= 2",
  hints:['CTE dimulai dengan <code>WITH nama AS (query)</code>, lalu query utama memakai nama itu seperti tabel.','Di dalam CTE, hitung akses per <code>visitor_id</code> sejak pukul 22.00.','<code>WITH akses_malam AS (SELECT visitor_id, COUNT(*) AS jumlah_akses FROM access_logs WHERE accessed_at &gt;= \'2026-04-02 22:00\' GROUP BY visitor_id) SELECT v.name, a.jumlah_akses FROM akses_malam a JOIN visitors v ON v.id = a.visitor_id WHERE a.jumlah_akses &gt;= 2</code>']},
 {id:16,title:'Nama di balik peta yang hilang',points:400,concept:'CTE + JOIN',ordered:false,
  story:'Semua benang Sesi 2 bertemu di satu titik: seseorang berulang kali masuk Ruang Arsip sesudah museum tutup, dan artefak yang ia pinjam belum kembali. Gabungkan kedua petunjuk itu dalam satu query terakhir.',
  task:'Dengan CTE, tampilkan tersangka, artefak, dan jumlah_akses untuk pengunjung yang mengakses Ruang Arsip pada atau setelah 2026-04-02 22:00 minimal 2 kali dan meminjam artefak yang belum kembali.',
  key:"WITH malam AS (SELECT visitor_id, COUNT(*) AS jumlah_akses FROM access_logs WHERE room = 'Ruang Arsip' AND accessed_at >= '2026-04-02 22:00' GROUP BY visitor_id HAVING COUNT(*) >= 2), belum_kembali AS (SELECT artifact_id, borrower FROM loans WHERE return_date IS NULL) SELECT v.name AS tersangka, a.name AS artefak, m.jumlah_akses FROM malam m JOIN visitors v ON v.id = m.visitor_id JOIN belum_kembali b ON b.borrower = v.name JOIN artifacts a ON a.id = b.artifact_id",
  hints:['Buat dua CTE: satu untuk akses Ruang Arsip tengah malam, satu untuk pinjaman yang belum kembali.','Hubungkan keduanya lewat nama peminjam, lalu ambil nama artefaknya dari <code>artifacts</code>.','<code>WITH malam AS (SELECT visitor_id, COUNT(*) AS jumlah_akses FROM access_logs WHERE room = \'Ruang Arsip\' AND accessed_at &gt;= \'2026-04-02 22:00\' GROUP BY visitor_id HAVING COUNT(*) &gt;= 2), belum_kembali AS (SELECT artifact_id, borrower FROM loans WHERE return_date IS NULL) SELECT v.name AS tersangka, a.name AS artefak, m.jumlah_akses FROM malam m JOIN visitors v ON v.id = m.visitor_id JOIN belum_kembali b ON b.borrower = v.name JOIN artifacts a ON a.id = b.artifact_id</code>']}

];

const THREADS={
 'evidence|suspects':'Botol minum, kunci lemari, dan bungkus serbuk menunjuk ke Tomi Ardiansyah dan Lukas Handoko. Catatan jadwal menunjuk ke Rendra Wibisono.',
 'evidence|locations':'Enam dari sepuluh barang bukti ada di Ruang Ganti Utama, tempat yang tidak punya kamera.',
 'locations|suspects':'Tomi dan Rendra terakhir terlihat di dua titik tanpa CCTV, dan alibi keduanya belum terverifikasi.',
 'locations|victims':'Bram ditemukan di Ruang Ganti Utama, Gilang di Ruang Medis. Dua lokasi tanpa kamera.'
};
const TABLES=['victims','suspects','locations','evidence','artifacts','visitors','access_logs','loans'];

const MSGS=[
 'Kamu salah langkah. Aku semakin dekat.',
 'Query-mu bocor. Jejakmu kubaca dari sini.',
 'Tiap kesalahan membuatku lebih dekat ke pintumu.',
 'Lampu ruang ganti masih mati, ya? Aku suka gelap.',
 'Kamu mencari di tempat yang salah. Aku tidak ada di sana.',
 'Jam terus berjalan. Detektif yang lambat selalu terlambat.',
 'Aku mendengar ketukan keyboardmu. Terdengar ragu.',
 'Hampir. Tapi hampir tidak menyelamatkan siapa pun.',
 'Kamu menutup satu pintu, aku membuka pintu lain.',
 'Jangan menoleh. Teruslah mengetik.',
 'Bukti yang kamu cari sudah lama kubersihkan.',
 'Satu kesalahan lagi, dan aku sudah duduk di sebelahmu.',
 'Hasilmu keliru. Terasa napasku di tengkukmu?',
 'Kesalahan sekecil nama kolom pun cukup bagiku untuk menemukanmu.',
 'Aku sabar. Kamu yang terburu-buru.'
];
const GOOD=['Kali ini kamu lolos. Jangan senang dulu.','Satu langkah menjauh. Aku masih mengamati.','Bagus. Aku mundur sebentar, hanya sebentar.'];

const DAILY=5, WRONG=12, HINTC=5, RIGHT=20;
const RANKS=[[0,'Magang Penyidik'],[1,'Penyidik Muda'],[3,'Penyidik'],[5,'Inspektur'],[7,'Inspektur Kepala'],[8,'Komisaris Detektif'],[10,'Komisaris Senior'],[12,'Kepala Penyidik'],[14,'Kepala Arsip Kasus'],[16,'Legenda DeadQuery']];
const DEFQ='SELECT * FROM ';

/* ---------- Util ---------- */
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const OFF=8*3600e3; /* WITA = UTC+8, tanpa waktu musim panas */
function wita(t){const d=new Date(t+OFF);return{y:d.getUTCFullYear(),m:d.getUTCMonth(),d:d.getUTCDate(),h:d.getUTCHours(),mi:d.getUTCMinutes()};}
const pad=n=>String(n).padStart(2,'0');
const inWindow=t=>{const h=wita(t).h;return h>=20||h<5;};
const nextFive=t=>{const w=wita(t);let x=Date.UTC(w.y,w.m,w.d,5)-OFF;if(x<=t)x+=864e5;return x;};
const dayKey=t=>{const w=wita(t);return w.y+'-'+(w.m+1)+'-'+w.d;};
const calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Status tersimpan ---------- */
const KEY='detektif-sql-v1';
function defState(){return{solved:{},attempts:{},hints:{},hintDay:{k:'',n:0},streak:0,best:0,threads:[],enabled:true,sound:true,test:false,meter:0,lockUntil:0,current:1,drafts:{},scare:true,mode:'dash',pos:{room:'hall',x:10,y:6},seen:{},briefSeen:{},errorLog:{},clues:{},notes:{},introSeen:false,intro2Seen:false,newsSeen:false,nightSolved:false,warnSeen:false,generalNote:'',accuseDraft:{main:0,accomplices:[],motive:'',evidence:[]},accusation:null,badgesSeen:[],badgesInit:false,bestResult:null,queryHistory:[],sandboxDraft:'SELECT * FROM artifacts;',profile:{name:'',badge:'Q'},autoSync:true};}
const isObj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const num=(v,d,min,max)=>{const n=Number(v);return Number.isFinite(n)?Math.max(min,Math.min(max,n)):d;};
function sanitizeState(input){
  const out=defState();
  if(!isObj(input))return out;
  ['enabled','sound','test','scare','introSeen','intro2Seen','newsSeen','nightSolved','warnSeen','badgesInit','autoSync'].forEach(k=>{if(typeof input[k]==='boolean')out[k]=input[k];});
  out.streak=num(input.streak,0,0,9999);out.best=num(input.best,0,0,9999);
  out.meter=num(input.meter,0,0,100);out.lockUntil=num(input.lockUntil,0,0,Number.MAX_SAFE_INTEGER);
  out.current=Math.round(num(input.current,1,1,QUESTS.length));
  if(input.mode==='map'||input.mode==='dash')out.mode=input.mode;
  if(isObj(input.hintDay))out.hintDay={k:String(input.hintDay.k||''),n:Math.round(num(input.hintDay.n,0,0,DAILY))};
  if(isObj(input.pos)&&(input.pos.room==='hall'||(Number.isInteger(input.pos.room)&&input.pos.room>=1&&input.pos.room<=QUESTS.length))){
    out.pos={room:input.pos.room,x:Math.round(num(input.pos.x,10,0,19)),y:Math.round(num(input.pos.y,6,0,11))};
  }
  if(Array.isArray(input.threads))out.threads=[...new Set(input.threads.filter(k=>Object.prototype.hasOwnProperty.call(THREADS,k)))];
  const questMap=(src,fn)=>{const o={};if(isObj(src))QUESTS.forEach(q=>{if(src[q.id]!==undefined){const v=fn(src[q.id]);if(v!==undefined)o[q.id]=v;}});return o;};
  out.solved=questMap(input.solved,v=>isObj(v)?{pts:num(v.pts,0,0,100000),clean:!!v.clean,at:num(v.at,0,0,Number.MAX_SAFE_INTEGER)}:undefined);
  out.attempts=questMap(input.attempts,v=>Math.round(num(v,0,0,100000)));
  out.hints=questMap(input.hints,v=>Math.round(num(v,0,0,3)));
  out.drafts=questMap(input.drafts,v=>typeof v==='string'?v.slice(0,10000):undefined);
  out.seen=questMap(input.seen,v=>v?1:undefined);
  out.briefSeen=questMap(input.briefSeen,v=>v?1:undefined);
  out.errorLog=(input.errorLog&&typeof input.errorLog==='object'&&!Array.isArray(input.errorLog))?input.errorLog:{};
  out.clues=questMap(input.clues,v=>v?1:undefined);
  out.notes=questMap(input.notes,v=>typeof v==='string'?v.slice(0,600):undefined);
  if(typeof input.generalNote==='string')out.generalNote=input.generalNote.slice(0,2000);
  const idList=(v,maxId,limit)=>Array.isArray(v)?[...new Set(v.map(Number).filter(n=>Number.isInteger(n)&&n>=1&&n<=maxId))].slice(0,limit):[];
  const cleanAccuse=v=>isObj(v)?{
    main:Math.round(num(v.main,0,0,7)),
    accomplices:idList(v.accomplices,7,2),
    motive:typeof v.motive==='string'?v.motive.slice(0,40):'',
    evidence:idList(v.evidence,10,3)
  }:{main:0,accomplices:[],motive:'',evidence:[]};
  out.accuseDraft=cleanAccuse(input.accuseDraft);
  if(isObj(input.accusation)){
    const a=cleanAccuse(input.accusation);
    if(a.main>=1&&a.accomplices.length===2&&a.motive&&a.evidence.length===3){
      out.accusation={...a,
        score:Math.round(num(input.accusation.score,0,0,100)),
        ending:typeof input.accusation.ending==='string'?input.accusation.ending.slice(0,80):'',
        at:num(input.accusation.at,0,0,Number.MAX_SAFE_INTEGER)};
    }
  }
  if(Array.isArray(input.badgesSeen))out.badgesSeen=[...new Set(input.badgesSeen.filter(v=>typeof v==='string').map(v=>v.slice(0,60)))].slice(0,50);
  if(isObj(input.profile)){
    out.profile={
      name:typeof input.profile.name==='string'?input.profile.name.slice(0,40):'',
      badge:['Q','DQ','SQL','★'].includes(input.profile.badge)?input.profile.badge:'Q'
    };
  }
  if(typeof input.sandboxDraft==='string')out.sandboxDraft=input.sandboxDraft.slice(0,10000);
  if(Array.isArray(input.queryHistory)){
    out.queryHistory=input.queryHistory.filter(v=>isObj(v)&&typeof v.sql==='string').slice(0,30).map(v=>({
      sql:v.sql.slice(0,10000),
      at:num(v.at,0,0,Number.MAX_SAFE_INTEGER),
      source:typeof v.source==='string'?v.source.slice(0,40):'Quest',
      status:typeof v.status==='string'?v.status.slice(0,40):''
    }));
  }
  if(isObj(input.bestResult)){
    out.bestResult={
      points:Math.round(num(input.bestResult.points,0,0,100000)),
      accusationScore:Math.round(num(input.bestResult.accusationScore,0,0,100)),
      clean:Math.round(num(input.bestResult.clean,0,0,QUESTS.length)),
      at:num(input.bestResult.at,0,0,Number.MAX_SAFE_INTEGER)};
  }
  return out;
}
function load(){try{const r=localStorage.getItem(KEY);if(r)return sanitizeState(JSON.parse(r));}catch(e){}return defState();}
let S=load();
/* Pengaturan global hanya boleh diubah admin/pemilik. Nilai lokal lama
   tidak dipercaya: player selalu mengikuti pengaturan server/default. */
let IS_ADMIN=false;
let GLOBAL_SETTINGS={enabled:true,sound:true,scare:true};
let ADMIN_SETTINGS_READY=false;
S.enabled=GLOBAL_SETTINGS.enabled;S.sound=GLOBAL_SETTINGS.sound;S.scare=GLOBAL_SETTINGS.scare;S.test=false;
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}try{if(typeof scheduleAutoSync==='function')scheduleAutoSync();}catch(e){}}

/* ---------- Mesin SQL ---------- */
let db=null, keyCache={}, curView='landing', sqlState='loading';
const MAX_ROWS=500, MAX_SQL_LENGTH=10000;
function execQuery(sql){
  const t0=performance.now();
  const stmt=db.prepare(sql);
  const cols=stmt.getColumnNames(), rows=[];
  let truncated=false;
  try{
    while(rows.length<MAX_ROWS&&stmt.step())rows.push(stmt.get());
    if(rows.length>=MAX_ROWS&&stmt.step())truncated=true;
  }finally{stmt.free();}
  return{cols,rows,ms:performance.now()-t0,truncated};
}
function keyResult(q){if(!keyCache[q.id])keyCache[q.id]=execQuery(q.key);return keyCache[q.id];}
function sqlFailed(){
  sqlState='failed';db=null;renderRunState();
  $('result').innerHTML='<div class="errbox">Mesin SQLite (sql.js) tidak berhasil dimuat. Periksa koneksi internet, lalu tekan tombol “Coba muat ulang mesin SQL”.</div>';
  $('resultStatus').textContent='Mesin SQL gagal dimuat. Periksa koneksi internet lalu coba muat ulang.';
}
function initDb(){
  sqlState='loading';renderRunState();
  return initSqlJs().then(SQL=>{
    db=new SQL.Database();db.run(SEED);db.run('PRAGMA query_only = ON');
    sqlState='ready';renderRunState();renderPanel();
  }).catch(sqlFailed);
}
function loadSqlEngine(){
  if(typeof initSqlJs==='function'){initDb();return;}
  sqlState='loading';renderRunState();
  const sc=document.createElement('script');
  sc.src='https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/sql-asm.js?retry='+Date.now();
  sc.onload=()=>{if(typeof initSqlJs==='function')initDb();else sqlFailed();};
  sc.onerror=sqlFailed;
  document.head.appendChild(sc);
}

/* ---------- Sang Pengintai ---------- */
function active(){return S.enabled&&(S.test||inWindow(Date.now()));}
function locked(){return active()&&S.lockUntil>Date.now();}
let lastMsg=-1, whisperText='';
function tick(){
  const now=Date.now();
  if(S.enabled&&!active()){S.meter=0;S.lockUntil=0;}
  else if(S.lockUntil&&S.lockUntil<=now){S.lockUntil=0;S.meter=0;}
  save();renderKiller();renderLock();
}
function addMeter(n){
  if(!active())return;
  const before=S.meter;
  S.meter=Math.max(0,Math.min(100,S.meter+n));
  if(S.meter>=100){S.lockUntil=nextFive(Date.now());}
  save();renderKiller();renderLock();
  if(n>0&&[50,75,100].some(x=>before<x&&S.meter>=x))setTimeout(()=>jumpscare(),60);
}
function whisper(t){whisperText=t;const w=$('whisper');w.textContent=t;w.classList.remove('pulse');void w.offsetWidth;w.classList.add('pulse');}
function randomMsg(){let i;do{i=Math.floor(Math.random()*MSGS.length);}while(i===lastMsg&&MSGS.length>1);lastMsg=i;return MSGS[i];}
let actx=null;
function getCtx(){actx=actx||new (window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume();return actx;}
function unlockAudio(){if(!S.sound)return;try{getCtx();}catch(e){}}
document.addEventListener('pointerdown',unlockAudio,{passive:true});
document.addEventListener('keydown',unlockAudio);
function bell(kind){
  if(!S.sound)return;
  try{
    const c=getCtx(),t=c.currentTime+.02;
    const notes=kind==='wrong'?[392,311]:kind==='alert'?[880,659,880]:[784,1047];
    notes.forEach((freq,i)=>{
      const o=c.createOscillator(),g=c.createGain(),start=t+i*.16;
      o.type='sine';o.frequency.setValueAtTime(freq,start);
      g.gain.setValueAtTime(0,start);
      g.gain.linearRampToValueAtTime(.16,start+.012);
      g.gain.exponentialRampToValueAtTime(.0001,start+1.15);
      o.connect(g);g.connect(c.destination);o.start(start);o.stop(start+1.2);
      const harm=c.createOscillator(),hg=c.createGain();
      harm.type='sine';harm.frequency.setValueAtTime(freq*2.76,start);
      hg.gain.setValueAtTime(.035,start);hg.gain.exponentialRampToValueAtTime(.0001,start+.45);
      harm.connect(hg);hg.connect(c.destination);harm.start(start);harm.stop(start+.5);
    });
  }catch(e){}
}
function thump(){
  if(!S.sound)return;
  try{
    const c=getCtx(),t=c.currentTime;
    [0,.28].forEach((d,i)=>{
      const o=c.createOscillator(),g=c.createGain();
      o.type='sine';o.frequency.setValueAtTime(i?48:58,t+d);o.frequency.exponentialRampToValueAtTime(34,t+d+.22);
      g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(.12,t+d+.03);g.gain.exponentialRampToValueAtTime(.001,t+d+.3);
      o.connect(g);g.connect(c.destination);o.start(t+d);o.stop(t+d+.32);
    });
  }catch(e){}
}

/* ---------- Render dasar ---------- */
function totalPoints(){return Object.values(S.solved).reduce((a,b)=>a+b.pts,0);}
function solvedCount(){return Object.keys(S.solved).length;}
function hintsLeft(){const k=dayKey(Date.now());if(S.hintDay.k!==k)S.hintDay={k,n:0};return DAILY-S.hintDay.n;}
function validUsername(name){return /^[A-Za-z0-9_.]{3,24}$/.test(String(name||'').trim())&&!['kamu','detektif','admin','deadquery'].includes(String(name||'').trim().toLowerCase());}
function detectiveName(){return validUsername(S.profile&&S.profile.name)?S.profile.name.trim():'Detektif';}
function initials(name){const parts=String(name||'DQ').replace(/[^A-Za-z0-9 ]/g,' ').trim().split(/\s+/).filter(Boolean);return ((parts[0]||'D')[0]+((parts[1]||parts[0]||'Q')[parts[1]?0:1]||'Q')).toUpperCase();}
function detectiveLabel(){return detectiveName()+' ('+rankName()+')';}
function rankName(){let r=RANKS[0][1];RANKS.forEach(x=>{if(solvedCount()>=x[0])r=x[1];});return r;}

function renderRoleStatus(){
  const pill=$('rolePill');if(!pill)return;
  const killer=typeof weeklyKillerStatus!=='undefined'&&weeklyKillerStatus&&weeklyKillerStatus.status==='accepted';
  const killerActive=killer&&weeklyKillerStatus.is_active_hours;
  pill.textContent=IS_ADMIN?'Admin':(killerActive?'Killer':'Detektif');
  pill.className='btn role-pill'+(IS_ADMIN?' admin':(killerActive?' killer':''));
  pill.title=IS_ADMIN?'Admin/pemilik situs · buka profil':(killer?(killerActive?'Killer Mingguan aktif sampai 05.00 WITA · buka profil':'Killer minggu ini, sekarang detektif biasa · buka profil'):'Detektif · buka profil');
  const avatar=$('avatarBtn');
  if(avatar){avatar.textContent=initials(detectiveName());avatar.hidden=!(typeof onlineUser==='function'&&onlineUser());}
  const pAvatar=$('profileAvatar');if(pAvatar)pAvatar.textContent=initials(detectiveName());
  const pName=$('profileUsername');if(pName)pName.textContent=detectiveName();
  const pRole=$('profileRole');if(pRole)pRole.textContent=pill.textContent+' · '+rankName();
}
function renderStats(){
  $('stats').innerHTML=
   '<div class="stat"><small>Total poin</small><b>'+totalPoints()+'</b><em>Poin investigasi</em></div>'+
   '<div class="stat"><small>Quest selesai</small><b>'+solvedCount()+' / '+QUESTS.length+'</b><em>'+(QUESTS.length-solvedCount())+' quest tersisa</em></div>'+
   '<div class="stat"><small>Nilai</small><b>'+gradeInfo().g+'</b><em>'+gradeInfo().pct+'% dari poin quest selesai</em></div>'+
   '<div class="stat"><small>Peringkat</small><b style="font-size:1.08rem">'+esc(rankName())+'</b><em>Rantai bersih '+S.streak+' · terbaik '+S.best+'</em></div>';
  $('stageSub').textContent='Selamat datang, '+detectiveName()+'. Lanjutkan dari petunjuk terakhir Anda.';
  renderRoleStatus();
}
/* Tema Jam Pembunuh: killer aktif 20.00-05.00 WITA, tampilan web berubah ala CCTV merah. */
function renderKillerTheme(){
  const now=Date.now(), w=wita(now);
  document.body.classList.toggle('killer-active',inWindow(now));
  document.body.classList.toggle('killer-calm',!S.scare);
  const clock=$('killerClock');
  if(clock)clock.textContent=pad(w.h)+':'+pad(w.mi)+':'+pad(new Date(now+OFF).getUTCSeconds())+' WITA';
}
renderKillerTheme();
setInterval(renderKillerTheme,1000);
function renderKiller(){
  const on=active(), now=Date.now(), w=wita(now);
  document.body.classList.toggle('night',on);
  $('stalker').classList.toggle('on',on);
  $('stBadge').textContent=!S.enabled?'dimatikan':(S.test?'mode uji coba':(on?'aktif':'tidur'));
  $('stClock').textContent='Sekarang '+pad(w.h)+'.'+pad(w.mi)+' WITA. Aktif 20.00 sampai 05.00.';
  $('meterVal').textContent=S.meter+' / 100';
  $('meterFill').style.width=S.meter+'%';
  $('meterBar').setAttribute('aria-valuenow',S.meter);
  $('hudFill').style.width=S.meter+'%';
  $('hudVal').textContent=S.meter;
  if(!whisperText||!on){
    $('whisper').textContent=!S.enabled?'Sang Pengintai dimatikan. Semua quest bisa dikerjakan kapan saja.':(on?'Aku sudah di sini. Selesaikan kasusnya sebelum aku sampai.':'Dia tidur sampai pukul 20.00. Manfaatkan waktunya.');
  }
  renderRunState();
}
let wasLocked=false;
function renderLock(){
  const l=locked();$('lock').hidden=!l;
  if(l&&!wasLocked&&IS_ADMIN){const b=$('lockOff');if(b)b.focus({preventScroll:true});}
  wasLocked=l;
  if(l){const ms=S.lockUntil-Date.now(),h=Math.floor(ms/36e5),m=Math.floor(ms%36e5/6e4);$('lockCount').textContent='Terbuka lagi dalam '+h+' jam '+m+' menit';}
  $('lockOff').hidden=!IS_ADMIN;$('lockReset').hidden=!(IS_ADMIN&&S.test);
}
function renderRunState(){
  const b=$('btnRun');
  if(sqlState==='loading'){b.disabled=true;b.textContent='Memuat mesin SQL...';return;}
  if(sqlState==='failed'||!db){b.disabled=false;b.textContent='Coba muat ulang mesin SQL';return;}
  b.disabled=locked();b.textContent=locked()?'Terkunci':'▶ Jalankan query';
}
function avail(id){if(id===1)return true;if(id===9)return !!S.accusation;return !!S.solved[id-1];}
const sessionOf=id=>id<=8?1:2;
const sessionQuests=n=>QUESTS.filter(q=>sessionOf(q.id)===n);
const sessionSolved=n=>sessionQuests(n).filter(q=>S.solved[q.id]).length;
const known=q=>!!(S.seen[q.id]||S.solved[q.id]);
const qt=q=>known(q)?q.title:'Judul tersembunyi';
function cur(){return QUESTS.find(q=>q.id===S.current)||QUESTS[0];}
function renderPanel(){
  const q=cur(),n=S.hints[q.id]||0,left=hintsLeft(),lk=locked();
  let cols='';
  if(db){cols=keyResult(q).cols.map(c=>'<span class="chip">'+esc(c)+'</span>').join('');}
  let hs='';
  for(let i=0;i<n;i++)hs+='<div class="hint"><b>Petunjuk '+(i+1)+'.</b> '+q.hints[i]+'</div>';
  let btn='';
  if(n<3){
    const cost=active()?'<span class="cost">Kedekatan +'+HINTC+'</span>':'';
    btn='<button class="btn hbtn" type="button" id="btnHint"'+((left<=0||lk)?' disabled':'')+'>Buka petunjuk '+(n+1)+cost+'</button>';
  }
  $('qpanel').innerHTML=
   '<p class="label">Sesi '+sessionOf(q.id)+' · Berkas kasus</p>'+
   '<div class="qmeta"><span class="qpill">Quest '+q.id+'</span><span class="pts">'+q.points+' poin'+(S.solved[q.id]?' · selesai':'')+'</span></div>'+
   '<h2 class="qtitle">'+esc(q.title)+'</h2>'+
   '<p class="story">'+esc(q.story)+'</p>'+
   '<div class="task"><p class="tk">Tugas SQL</p><p>'+esc(q.task)+'</p><hr><p class="tk">Kolom hasil</p><div class="cols">'+cols+'</div><p class="note">Tampilkan tepat kolom ini (urutan kolom bebas); kolom tambahan atau yang kurang membuat jawaban salah.</p></div>'+
   '<div class="proghead"><span>'+solvedCount()+' / '+QUESTS.length+' quest selesai</span><span>Sesi '+sessionOf(q.id)+' · '+esc(q.concept)+'</span></div><div class="progbar"><i style="width:'+(solvedCount()/QUESTS.length*100)+'%"></i></div>'+
   '<div class="hintsec"><div class="hinthead"><b>Petunjuk</b><span class="pillsoft">'+n+' / 3 dibuka</span></div><p class="note" style="margin:6px 0 10px">Sisa hari ini: '+left+' / '+DAILY+(left<=0&&n<3?' (batas harian tercapai)':'')+'</p><div class="hints">'+hs+'</div>'+(hs&&btn?'<div style="height:10px"></div>':'')+btn+'</div>'+
    '<div class="qconcept"><p class="label">Konsep SQL</p><span class="chip">'+esc(q.concept)+'</span></div>'+
   '<div class="refs"><p class="label">Referensi kasus</p><button class="btn refbtn" type="button" data-open="mSchema">Schema database</button><button class="btn refbtn" type="button" data-open="mGlossary">Glosarium SQL</button><button class="btn refbtn" type="button" data-sandbox="1">Latihan bebas</button><button class="btn refbtn" type="button" id="btnBrief">Baca berkas investigasi</button></div>';
  $('qvCrumb').textContent='Sesi '+sessionOf(q.id)+' · Quest '+q.id+' dari '+QUESTS.length+' · '+q.title;
  const ta=$('sql');
  if(ta.dataset.q!==String(q.id)){ta.value=S.drafts[q.id]||DEFQ;ta.dataset.q=q.id;}
  if(typeof syncSqlEditor==='function')syncSqlEditor(ta);
}

/* ---------- Papan investigasi ---------- */
const PINS=['#e23b4e','#e3b24f','#5aa9e6','#6cd39a'];
const BN=[
 {id:'v1',t:'p',x:3,y:3,r:-3,w:15,cap:'Bram Santoso',sub:'Pelatih Kepala, korban',show:1,av:0,dead:1},
 {id:'v2',t:'p',x:20,y:3,r:2.5,w:15,cap:'Gilang Mahendra',sub:'Asisten Pelatih, selamat',show:1,av:1},
 {id:'l1',t:'n',x:3,y:28,r:-1.5,w:24,cap:'Ruang Ganti Utama',sub:'TKP · CCTV mati',show:3},
 {id:'l7',t:'n',x:29,y:28,r:1.2,w:24,cap:'Ruang Manajemen',sub:'CCTV mati',show:5},
 {id:'l3',t:'n',x:3,y:46,r:-1,w:24,cap:'Dapur Katering',sub:'CCTV aktif',show:5},
 {id:'l2',t:'n',x:29,y:46,r:1.6,w:24,cap:'Lorong Servis',sub:'CCTV aktif',show:5},
 {id:'l4',t:'n',x:3,y:64,r:-1.3,w:24,cap:'Ruang Medis',sub:'CCTV mati',show:5},
 {id:'l5',t:'n',x:29,y:64,r:1.1,w:24,cap:'Lapangan Latihan',sub:'CCTV aktif',show:6},
 {id:'l6',t:'n',x:3,y:82,r:-.8,w:24,cap:'Parkiran Staf',sub:'CCTV aktif',show:6},
 {id:'l8',t:'n',x:29,y:82,r:1.4,w:24,cap:'Ruang Ganti Tamu',sub:'CCTV aktif',show:6},
 {id:'e1',t:'e',x:58,y:3,r:-1.4,w:25,cap:'Botol minum klub',clue:'Residu putih di dasar botol',show:4},
 {id:'e2',t:'e',x:86,y:3,r:1.1,w:25,cap:'Sarung tangan lateks',show:4},
 {id:'e3',t:'e',x:58,y:22,r:-.8,w:25,cap:'Catatan jadwal minum',clue:'Jadwal minum pelatih ditulis tangan',show:4},
 {id:'e4',t:'e',x:86,y:22,r:1.5,w:25,cap:'Kunci lemari nomor 12',show:4},
 {id:'e8',t:'e',x:58,y:41,r:-1.2,w:25,cap:'Termos kosong',show:4},
 {id:'e9',t:'e',x:86,y:41,r:1.3,w:25,cap:'Tutup botol retak',clue:'Retak karena dibuka paksa',show:4},
 {id:'e5',t:'e',x:58,y:60,r:-1.1,w:25,cap:'Bungkus serbuk putih',clue:'Serbuk sama dengan residu botol',show:5},
 {id:'e6',t:'e',x:86,y:60,r:.9,w:25,cap:'Rekaman telepon manajer',show:5},
 {id:'e7',t:'e',x:58,y:79,r:-1.5,w:25,cap:'Jejak sepatu berlumpur',clue:'Pola sol cocok sepatu ofisial',show:5},
 {id:'e10',t:'e',x:86,y:79,r:1.2,w:25,cap:'Handuk bernoda',show:5},
 {id:'s3',t:'p',x:118,y:3,r:-2.5,w:14,cap:'Tomi Ardiansyah',sub:'Kapten Tim',show:2,av:2},
 {id:'s1',t:'p',x:136,y:3,r:2.2,w:14,cap:'Rendra Wibisono',sub:'Manajer Klub',show:2,av:4},
 {id:'s2',t:'p',x:118,y:25,r:1.8,w:14,cap:'Sinta Ambarwati',sub:'Dokter Tim',show:2,av:6},
 {id:'s7',t:'p',x:136,y:25,r:-2,w:14,cap:'Hendra Basuki',sub:'Ofisial Pertandingan',show:2,av:5},
 {id:'s4',t:'p',x:118,y:47,r:-2.2,w:14,cap:'Lukas Handoko',sub:'Koki Katering',show:5,av:3},
 {id:'s5',t:'p',x:136,y:47,r:2,w:14,cap:'Mira Kusuma',sub:'Jurnalis Olahraga',show:5,av:7},
 {id:'s6',t:'p',x:127,y:69,r:-1.6,w:14,cap:'Yoga Prasetya',sub:'Petugas Kebersihan',show:5,av:8}
];
const EDGES={
 'evidence|suspects':[['e1','s3'],['e2','s4'],['e3','s1'],['e4','s3'],['e5','s4'],['e6','s1'],['e7','s7'],['e10','s2']],
 'evidence|locations':[['e1','l1'],['e2','l1'],['e3','l1'],['e4','l1'],['e8','l1'],['e9','l1'],['e5','l3'],['e6','l7'],['e7','l2'],['e10','l4']],
 'locations|suspects':[['s1','l7'],['s2','l4'],['s3','l1'],['s4','l3'],['s5','l6'],['s6','l2'],['s7','l2']],
 'locations|victims':[['v1','l1'],['v2','l4']]
};
const QUEST_THREADS={1:['locations|victims'],5:['evidence|suspects'],6:['evidence|locations'],8:['locations|suspects']};
function ensureThreadsFromSolved(){
  let changed=false;
  Object.keys(QUEST_THREADS).forEach(qid=>{
    if(!S.solved[qid])return;
    QUEST_THREADS[qid].forEach(k=>{if(!S.threads.includes(k)){S.threads.push(k);changed=true;}});
  });
  if(changed)save();
}
const BG=['#6b5a4a','#5a6270','#4a5a52','#6a5560','#55506a','#665a44','#4a5560'];
function avatar(i,dead){
  const bg=BG[i%BG.length],hair=['M12 14C12 6 28 6 28 14L28 12C28 4 12 4 12 12Z','M11 15C10 5 30 5 29 15L25 10H15Z','M13 13C14 6 26 6 27 13L20 9Z','M12 16C11 4 29 4 28 16C26 9 14 9 12 16Z'][i%4];
  const extra=i%3===1?'<rect x="14" y="15" width="5" height="3" rx="1" fill="none" stroke="#d8d0c0" stroke-width=".8"/><rect x="21" y="15" width="5" height="3" rx="1" fill="none" stroke="#d8d0c0" stroke-width=".8"/>':'';
  return '<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" fill="'+bg+'"/><rect y="26" width="40" height="14" fill="rgba(0,0,0,.18)"/><path d="M5 40C6 30 13 26 20 26S34 30 35 40Z" fill="#26211f"/><circle cx="20" cy="17" r="7.5" fill="#d2ad8c"/><path d="'+hair+'" fill="#1d1816"/>'+extra+(dead?'<path d="M3 3L12 3L3 12Z" fill="#111"/>':'')+'<rect width="40" height="40" fill="url(#none)" opacity="0"/></svg>';
}
const shownNodes=new Set(), shownEdges=new Set();
function nodeHtml(n,isNew){
  const st='--x:'+n.x+';--y:'+n.y+';--w:'+n.w+';--r:'+n.r+'deg';
  const cls=(isNew?' new':'');
  if(n.t==='p')return '<div class="pn pol'+(n.dead?' dead':'')+cls+'" style="'+st+'"><div class="ph">'+avatar(n.av,n.dead)+'</div><b>'+esc(n.cap)+'</b><small>'+esc(n.sub)+'</small></div>';
  if(n.t==='n')return '<div class="pn nt'+cls+'" style="'+st+'"><b>'+esc(n.cap)+'</b><small>'+esc(n.sub)+'</small></div>';
  return '<div class="pn tg'+cls+'" style="'+st+'"><small class="k">BUKTI '+pad(+n.id.slice(1))+'</small><b>'+esc(n.cap)+'</b>'+(n.clue?'<i>'+esc(n.clue)+'</i>':'')+'</div>';
}
function pinPos(n){return [n.x+n.w/2,n.y+.8];}
function renderBoard(){
  ensureThreadsFromSolved();
  const nodes=BN.filter(n=>S.solved[n.show]);
  $('boardCount').textContent=S.threads.length+' / 4 benang merah';
  $('corkEmpty').hidden=nodes.length>0;
  $('cards').innerHTML=nodes.map(n=>{const isNew=!shownNodes.has(n.id);shownNodes.add(n.id);return nodeHtml(n,isNew&&!calm);}).join('');
  const pos={};nodes.forEach(n=>pos[n.id]=pinPos(n));
  let sh='',th='',pins='';
  S.threads.forEach(k=>(EDGES[k]||[]).forEach(e=>{
    const a=pos[e[0]],b=pos[e[1]];if(!a||!b)return;
    const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,len=Math.hypot(a[0]-b[0],a[1]-b[1]),sag=2.5+len*.07;
    const d='M'+a[0]+' '+a[1]+' Q'+mx+' '+(my+sag)+' '+b[0]+' '+b[1];
    const id=e.join('-'),fresh=!shownEdges.has(id);shownEdges.add(id);
    const c=fresh&&!calm?' draw':'';
    sh+='<path class="sh'+c+'" pathLength="1" d="'+d+'" transform="translate(.5 .7)"/>';
    th+='<path class="t'+c+'" pathLength="1" d="'+d+'"/>';
  }));
  nodes.forEach((n,i)=>{const p=pos[n.id],c=PINS[i%PINS.length];pins+='<circle cx="'+(p[0]+.4)+'" cy="'+(p[1]+.7)+'" r="1.15" fill="rgba(0,0,0,.45)"/><circle cx="'+p[0]+'" cy="'+p[1]+'" r="1.15" fill="'+c+'"/><circle cx="'+(p[0]-.35)+'" cy="'+(p[1]-.4)+'" r=".35" fill="rgba(255,255,255,.7)"/>';});
  $('strings').innerHTML=sh+th;$('pinsvg').innerHTML=pins;
  $('threads').innerHTML=S.threads.map(k=>'<li><b>'+k.replace('|',' + ')+'</b><br>'+esc(THREADS[k])+'</li>').join('');
  $('threadNote').textContent=S.threads.length?'':'Selesaikan quest yang membuktikan hubungan antar-tabel dengan jawaban query yang benar untuk merentangkan benang merah.';
}
function renderLand(){
  const n=solvedCount();
  $('lStart').innerHTML=(n?'Lanjutkan investigasi':'Mulai investigasi')+' &rarr;';
  $('lFoot').textContent=n?('Progres tersimpan: '+n+' dari '+QUESTS.length+' quest selesai.'):'Progres tersimpan otomatis di perangkat ini.';
}
function renderAll(){renderLand();renderStats();renderKiller();renderLock();renderPanel();renderBoard();renderPinned();renderMapStrip();renderDash();}

/* ---------- Jalankan dan nilai ---------- */
function stripSql(s){return s.replace(/\/\*[\s\S]*?\*\//g,' ').replace(/--[^\n]*/g,' ').trim();}
function maskSql(s){return stripSql(String(s).replace(/'(?:[^']|'')*'/g,"''"));}
function norm(v){if(v===null||v===undefined)return null;if(typeof v==='number')return Math.round(v*1e6)/1e6;return String(v);}
function grade(p,k,ordered){
  const pc=p.cols.map(c=>c.toLowerCase()),kc=k.cols.map(c=>c.toLowerCase());
  if(pc.length!==kc.length||pc.slice().sort().join('\u0001')!==kc.slice().sort().join('\u0001'))return 'kolom';
  if(p.rows.length!==k.rows.length)return 'baris';
  const queues={};pc.forEach((c,i)=>{(queues[c]=queues[c]||[]).push(i);});
  const idx=kc.map(c=>queues[c].shift());
  const pr=p.rows.map(r=>JSON.stringify(idx.map(i=>norm(r[i])))),kr=k.rows.map(r=>JSON.stringify(r.map(norm)));
  if(!ordered){pr.sort();kr.sort();}
  for(let i=0;i<pr.length;i++)if(pr[i]!==kr[i])return 'nilai';
  return 'benar';
}
function table(r){
  if(!r.cols.length)return '<div class="empty">Query berjalan, tetapi tidak menghasilkan kolom.</div>';
  const head='<tr>'+r.cols.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr>';
  const rows=r.rows.slice(0,200).map(row=>'<tr>'+row.map(v=>'<td>'+(v===null?'<span class="nul">NULL</span>':esc(v))+'</td>').join('')+'</tr>').join('');
  const note=r.rows.length>200?'<p class="note" style="margin-top:8px">Menampilkan 200 baris pertama dari '+r.rows.length+' baris yang diambil.</p>':'';
  return '<div class="tablewrap"><table>'+head+(rows||'<tr><td class="empty" colspan="'+r.cols.length+'">Tidak ada baris.</td></tr>')+'</table></div>'+note;
}
function burst(){
  const b=$('burst');b.classList.remove('go');
  b.innerHTML=Array.from({length:22},(_,i)=>{const a=Math.random()*Math.PI*2,d=50+Math.random()*70;return '<span style="--x:'+Math.round(Math.cos(a)*d)+'px;--y:'+Math.round(Math.sin(a)*d)+'px;animation-delay:'+(i%4*30)+'ms"></span>';}).join('');
  void b.offsetWidth;b.classList.add('go');
}
function celebrate(){
  const s=$('stamp');s.classList.remove('show');void s.offsetWidth;s.classList.add('show');
  burst();const c=$('resCard');c.classList.remove('pop');void c.offsetWidth;c.classList.add('pop');
}
/* ---------- Paket Belajar: editor, error, glosarium, riwayat, sandbox ---------- */
const SQL_KEYWORDS=['SELECT','DISTINCT','FROM','WHERE','AND','OR','NOT','NULL','IS','LIKE','IN','BETWEEN','JOIN','LEFT','INNER','ON','GROUP','BY','HAVING','ORDER','ASC','DESC','LIMIT','AS','CASE','WHEN','THEN','ELSE','END','WITH'];
const SQL_FUNCTIONS=['COUNT','LENGTH','COALESCE','SUM','AVG','MIN','MAX','ROUND','UPPER','LOWER'];
function highlightSql(sql){
  const pattern=/(--[^\n]*|\/\*[\s\S]*?\*\/)|('(?:[^']|'')*')|\b(SELECT|DISTINCT|FROM|WHERE|AND|OR|NOT|NULL|IS|LIKE|IN|BETWEEN|LEFT|INNER|JOIN|ON|GROUP|BY|HAVING|ORDER|ASC|DESC|LIMIT|AS|CASE|WHEN|THEN|ELSE|END|WITH)\b|\b(COUNT|LENGTH|COALESCE|SUM|AVG|MIN|MAX|ROUND|UPPER|LOWER)(?=\s*\()|\b\d+(?:\.\d+)?\b|\b(victims|suspects|locations|evidence|artifacts|visitors|access_logs|loans)\b/gi;
  let out='',last=0,m;
  while((m=pattern.exec(String(sql)))!==null){
    out+=esc(String(sql).slice(last,m.index));
    const cls=m[1]?'tok-com':m[2]?'tok-str':m[3]?'tok-kw':m[4]?'tok-fn':/^\d/.test(m[0])?'tok-num':'tok-tbl';
    out+='<span class="'+cls+'">'+esc(m[0])+'</span>';
    last=m.index+m[0].length;
  }
  return out+esc(String(sql).slice(last));
}
function levenshtein(a,b){
  const dp=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){
    let prev=dp[0];dp[0]=i;
    for(let j=1;j<=b.length;j++){
      const tmp=dp[j];
      dp[j]=Math.min(dp[j]+1,dp[j-1]+1,prev+(a[i-1]===b[j-1]?0:1));
      prev=tmp;
    }
  }
  return dp[b.length];
}
function didYouMean(word,candidates){
  const w=String(word).toLowerCase();
  let best=null,bestScore=Infinity;
  candidates.forEach(c=>{
    const score=levenshtein(w,String(c).toLowerCase());
    if(score<bestScore){bestScore=score;best=c;}
  });
  return bestScore<=Math.max(2,Math.floor(w.length/3))?best:null;
}
function allColumnNames(){
  const out=new Set();
  Object.values(SCHEMA).forEach(cols=>cols.forEach(c=>out.add(c[0])));
  return [...out];
}
function explainSqlError(message){
  const msg=String(message||'');
  let m=msg.match(/no such table:\s*([\w.]+)/i);
  if(m){
    const name=m[1].split('.').pop(),sug=didYouMean(name,TABLES);
    return 'Table "'+name+'" does not exist.'+(sug?' Did you mean the "'+sug+'" table?':' Check the table list in the database schema.');
  }
  m=msg.match(/no such column:\s*([\w.]+)/i);
  if(m){
    const name=m[1].split('.').pop(),sug=didYouMean(name,allColumnNames());
    return 'Column "'+m[1]+'" does not exist.'+(sug?' Did you mean the "'+sug+'" column?':' Check the column names in the database schema, including table aliases.');
  }
  m=msg.match(/ambiguous column name:\s*([\w.]+)/i);
  if(m)return 'Column "'+m[1]+'" is ambiguous because it exists in more than one table. Qualify it with a table alias, for example a.'+m[1].split('.').pop()+'.';
  m=msg.match(/no such function:\s*([\w]+)/i);
  if(m){
    const sug=didYouMean(m[1],SQL_FUNCTIONS);
    return 'Function "'+m[1]+'" does not exist.'+(sug?' Did you mean the '+sug+'() function?':' Check the spelling of the function name.');
  }
  m=msg.match(/syntax error(?: near "([^"]+)")?/i);
  if(m)return 'Syntax error'+(m[1]?' near "'+m[1]+'"':'')+'. Check commas, parentheses, quotes, and clause order such as SELECT, FROM, WHERE, GROUP BY, then ORDER BY.';
  if(/incomplete input/i.test(msg))return 'Incomplete query. Check for unclosed parentheses, quotes, or clauses.';
  if(/misuse of aggregate|aggregate functions are not allowed/i.test(msg))return 'Aggregate functions such as COUNT() cannot be used in WHERE. Use HAVING to filter GROUP BY results.';
  if(/datatype mismatch/i.test(msg))return 'Datatype mismatch. Check whether you are comparing a number with text or the other way around.';
  if(/RIGHT and FULL OUTER JOIN/i.test(msg))return 'RIGHT JOIN and FULL JOIN are not supported by this engine. Use LEFT JOIN and swap the table order.';
  return 'SQL error: '+msg+'. Check the table names, column names, and clause order in the database schema and glossary.';
}
function validateSql(sql){
  if(sql.length>MAX_SQL_LENGTH)return{error:'Query is too long. Maximum '+MAX_SQL_LENGTH+' characters per attempt.'};
  const clean=maskSql(sql).replace(/;+\s*$/,'');
  if(!clean)return{error:'The editor is empty. Write a SELECT query first.'};
  if(!/^(select|with)\b/i.test(clean)||/\b(insert|update|delete|replace|drop|alter|create|pragma|attach|detach|vacuum|reindex)\b/i.test(clean)){
    return{error:'Only SELECT queries are allowed at this investigation desk.'};
  }
  if(/\brecursive\b/i.test(clean))return{error:'Recursive queries are not allowed in this session because they can freeze the page.'};
  if(clean.includes(';'))return{error:'Run one query at a time.'};
  return{clean};
}
const GLOSSARY=[
 ['SELECT','Memilih kolom yang ditampilkan dari sebuah tabel.','SELECT name, role FROM victims'],
 ['WHERE','Menyaring baris berdasarkan syarat.','SELECT name FROM suspects WHERE is_insider = 1'],
 ['DISTINCT','Membuang baris hasil yang berulang sehingga setiap nilai hanya muncul sekali.','SELECT DISTINCT category FROM artifacts'],
 ['LIKE','Mencari pola teks. Tanda % berarti karakter apa pun, tanda _ berarti satu karakter.','SELECT name FROM artifacts WHERE name LIKE \'%Kris%\''],
 ['IS NULL','Menguji nilai kosong NULL. Jangan memakai = NULL.','SELECT borrower FROM loans WHERE return_date IS NULL'],
 ['JOIN','Menggabungkan baris dari dua tabel berdasarkan kolom penghubung.','SELECT s.name, e.item FROM evidence e JOIN suspects s ON e.linked_to_suspect_id = s.id'],
 ['LEFT JOIN','Seperti JOIN, tetapi semua baris tabel kiri tetap tampil walau tidak punya pasangan. Kolom pasangan yang kosong menjadi NULL.','SELECT a.name, l.status FROM artifacts a LEFT JOIN loans l ON l.artifact_id = a.id'],
 ['GROUP BY','Mengelompokkan baris agar fungsi agregat seperti COUNT() dihitung per kelompok.','SELECT room, COUNT(*) FROM access_logs GROUP BY room'],
 ['HAVING','Menyaring hasil kelompok setelah GROUP BY. WHERE menyaring baris sebelum pengelompokan.','SELECT room, COUNT(*) AS jumlah FROM access_logs GROUP BY room HAVING COUNT(*) >= 2'],
 ['COUNT','Menghitung jumlah baris. COUNT(*) menghitung semua baris, COUNT(kolom) melewati NULL.','SELECT COUNT(*) AS jumlah FROM evidence'],
 ['ORDER BY','Mengurutkan hasil. ASC dari kecil ke besar, DESC dari besar ke kecil.','SELECT item, weight_gram FROM evidence ORDER BY weight_gram DESC'],
 ['LIMIT','Membatasi jumlah baris hasil, biasanya setelah ORDER BY.','SELECT item FROM evidence ORDER BY weight_gram DESC LIMIT 3'],
 ['CASE','Membuat kolom baru berdasarkan syarat berurutan, seperti if-else di dalam query.','SELECT name, CASE WHEN insured_value >= 500 THEN \'Sangat berharga\' ELSE \'Standar\' END AS kelas FROM artifacts'],
 ['CTE (WITH)','Memberi nama pada query sementara agar query utama lebih mudah dibaca dan bisa memakai hasilnya seperti tabel.','WITH malam AS (SELECT visitor_id FROM access_logs) SELECT * FROM malam'],
 ['Subquery','Query di dalam query lain, biasanya di dalam kurung setelah IN atau perbandingan.','SELECT name FROM suspects WHERE last_seen_location_id IN (SELECT id FROM locations WHERE cctv_available = 0)'],
 ['COALESCE','Mengembalikan nilai pertama yang tidak NULL, berguna untuk teks pengganti.','SELECT COALESCE(critical_clue, \'Belum ada petunjuk\') FROM evidence'],
 ['LENGTH','Menghitung jumlah karakter sebuah teks.','SELECT item, LENGTH(item) AS panjang_nama FROM evidence'],
 ['AS (alias)','Memberi nama sementara pada kolom atau tabel agar hasil dan query lebih mudah dibaca.','SELECT name AS tersangka FROM suspects']
];
function recapForConcept(concept){
  const c=String(concept).toUpperCase();
  const terms=GLOSSARY.filter(g=>{
    const term=g[0].replace(' (WITH)','').replace(' (alias)','').toUpperCase();
    return c.includes(term)||(term==='CTE'&&c.includes('CTE'));
  });
  if(!terms.length)return '';
  return '<b>Rekap konsep: '+esc(concept)+'</b>'+terms.map(g=>'<p><code>'+esc(g[0])+'</code> — '+esc(g[1])+'</p>').join('');
}
function renderGlossary(filter){
  const f=String(filter||'').trim().toLowerCase();
  const items=GLOSSARY.filter(g=>!f||(g[0]+' '+g[1]+' '+g[2]).toLowerCase().includes(f));
  $('glossaryBody').innerHTML=items.length?items.map(g=>
    '<article class="glossary-item"><h3>'+esc(g[0])+'</h3><p>'+esc(g[1])+'</p><code>'+esc(g[2])+'</code></article>'
  ).join(''):'<p class="note">Istilah tidak ditemukan. Coba kata kunci lain, misalnya JOIN atau NULL.</p>';
}
function openGlossary(){renderGlossary($('glossarySearch').value);openModal('mGlossary');}
$('glossarySearch').addEventListener('input',e=>renderGlossary(e.target.value));

function recordHistory(sql,source,status){
  const clean=String(sql).trim();if(!clean)return;
  const first=S.queryHistory[0];
  if(first&&first.sql===clean&&first.source===source){first.status=status;first.at=Date.now();}
  else S.queryHistory.unshift({sql:clean,at:Date.now(),source,status});
  S.queryHistory=S.queryHistory.slice(0,30);save();
}
function renderHistory(){
  $('historyBody').innerHTML=S.queryHistory.length?S.queryHistory.map((h,i)=>{
    const w=wita(h.at);
    return '<button class="history-item" type="button" data-history="'+i+'"><small>'+esc(h.source)+' · '+esc(h.status||'')+' · '+w.d+' '+BLN[w.m]+' '+pad(w.h)+'.'+pad(w.mi)+' WITA</small><code>'+esc(h.sql)+'</code></button>';
  }).join(''):'<p class="note">Belum ada riwayat. Query yang kamu jalankan akan tercatat di sini.</p>';
}
function openHistory(){renderHistory();openModal('mHistory');}
$('historyBody').addEventListener('click',e=>{
  const b=e.target.closest('[data-history]');if(!b)return;
  const h=S.queryHistory[Number(b.dataset.history)];if(!h)return;
  closeModals();
  if(curView==='sandbox'){
    const ta=$('sandboxSql');ta.value=h.sql;S.sandboxDraft=h.sql;save();syncSqlEditor(ta);ta.focus();
  }else{
    if(curView!=='quest')showView('quest');
    const ta=$('sql');ta.value=h.sql;S.drafts[S.current]=h.sql;save();syncSqlEditor(ta);ta.focus();
  }
});
$('btnHistoryClear').addEventListener('click',()=>{S.queryHistory=[];save();renderHistory();});

function autocompleteSuggestions(prefix,before){
  const TABLE_DESCRIPTIONS={victims:'Tabel: Data korban',suspects:'Tabel: Data tersangka',locations:'Tabel: Data lokasi',evidence:'Tabel: Data barang bukti',artifacts:'Tabel: Data artefak museum',visitors:'Tabel: Data pengunjung museum',access_logs:'Tabel: Catatan akses ruangan',loans:'Tabel: Data peminjaman artefak'};
  const p=String(prefix||'').toLowerCase();
  const dot=String(before||'').match(/([A-Za-z_][\w]*)\.([A-Za-z_][\w]*)?$/);
  let pool=[];
  if(dot){
    const aliasMap={};
    const re=/\b(?:from|join)\s+([A-Za-z_][\w]*)(?:\s+(?:as\s+)?([A-Za-z_][\w]*))?/gi;
    let m;while((m=re.exec(String(before)))!==null){
      aliasMap[m[1].toLowerCase()]=m[1].toLowerCase();
      if(m[2]&&!SQL_KEYWORDS.includes(m[2].toUpperCase()))aliasMap[m[2].toLowerCase()]=m[1].toLowerCase();
    }
    const table=aliasMap[dot[1].toLowerCase()]||dot[1].toLowerCase();
    if(SCHEMA[table])pool=SCHEMA[table].map(c=>({value:c[0],kind:'Kolom',type:c[1],table}));
  }else if(/\b(from|join)\s+[\w]*$/i.test(String(before||''))){
    pool=TABLES.map(t=>({value:t,kind:'Tabel',type:'table',table:t}));
  }else{
    pool=[
      ...SQL_KEYWORDS.map(k=>({value:k,kind:'Kata kunci',type:'keyword',table:'SQL'})),
      ...SQL_FUNCTIONS.map(k=>({value:k,kind:'Fungsi',type:'function',table:'SQL'})),
      ...TABLES.map(t=>({value:t,kind:'Tabel',type:'table',table:t})),
      ...Object.entries(SCHEMA).flatMap(([t,cols])=>cols.map(c=>({value:c[0],kind:'Kolom',type:c[1],table:t})))
    ];
  }
  const seen=new Set();
  return pool.filter(x=>{
    const key=x.value.toLowerCase()+'|'+(x.table||'');
    if(seen.has(key)||!x.value.toLowerCase().startsWith(p)||x.value.toLowerCase()===p)return false;
    seen.add(key);return true;
  }).slice(0,8);
}
function syncSqlEditor(ta){
  const code=ta.dataset.highlight?$(ta.dataset.highlight):null;
  if(code)code.innerHTML=highlightSql(ta.value)+'\n';
  const pre=ta.parentElement.querySelector('.sql-highlight');
  if(pre){pre.scrollTop=ta.scrollTop;pre.scrollLeft=ta.scrollLeft;}
  const gutter=ta.parentElement.querySelector('.sql-gutter');
  if(gutter){gutter.innerHTML=ta.value.split('\n').map((_,i)=>'<span>'+(i+1)+'</span>').join('');gutter.scrollTop=ta.scrollTop;}
}
function setupSqlEditor(textareaId,highlightId,completeId,onInput){
  const ta=$(textareaId),box=$(completeId);
  ta.dataset.highlight=highlightId;ta.wrap='off';
  let gutter=ta.parentElement.querySelector('.sql-gutter');
  if(!gutter){gutter=document.createElement('div');gutter.className='sql-gutter';gutter.setAttribute('aria-hidden','true');ta.parentElement.prepend(gutter);}
  ta.dataset.gutter='1';
  let items=[],index=0,prefixStart=0;
  const hide=()=>{box.hidden=true;items=[];};
  const positionComplete={};
  const show=()=>{
    const caret=ta.selectionStart,before=ta.value.slice(0,caret);
    const dot=before.match(/([A-Za-z_][\w]*)\.([A-Za-z_][\w]*)?$/);
    const word=before.match(/([A-Za-z_][\w]*)$/);
    const prefix=dot?(dot[2]||''):(word?word[1]:'');
    if(!dot&&prefix.length<1&&!/\s$/.test(before)){hide();return;}
    prefixStart=caret-prefix.length;
    items=autocompleteSuggestions(prefix,before);index=0;
    if(!items.length){hide();return;}
    box.innerHTML=items.map((x,i)=>'<button type="button" role="option" data-complete="'+i+'" aria-selected="'+(i===index)+'"><span class="complete-icon">'+(x.kind==='Tabel'?'▦':x.kind==='Kolom'?'⬡':x.kind==='Fungsi'?'ƒ':'⌁')+'</span><span class="complete-value">'+esc(x.value)+'</span><span class="complete-type">('+esc(x.type||x.kind)+')</span><small>'+esc(x.table||'')+'</small></button>').join('');
    box.hidden=false;
    const cs=getComputedStyle(ta),lineHeight=parseFloat(cs.lineHeight)||22;
    const lines=before.split('\n'),line=lines[lines.length-1];
    const canvas=positionComplete.canvas||(positionComplete.canvas=document.createElement('canvas'));
    const ctx=canvas.getContext('2d');ctx.font=cs.font;
    const x=parseFloat(cs.paddingLeft)+ctx.measureText(line).width-ta.scrollLeft;
    const y=parseFloat(cs.paddingTop)+(lines.length-1)*lineHeight-ta.scrollTop;
    const boxWidth=Math.min(430,ta.clientWidth);
    box.style.width=boxWidth+'px';
    box.style.left=Math.max(0,Math.min(x,ta.clientWidth-boxWidth))+'px';
    const below=y+lineHeight+6;
    box.style.top=(below+box.offsetHeight>ta.clientHeight&&y-box.offsetHeight-6>=0?y-box.offsetHeight-6:below)+'px';
  };
  const paint=()=>{
    [...box.querySelectorAll('[data-complete]')].forEach((b,i)=>b.setAttribute('aria-selected',i===index));
  };
  const insert=i=>{
    const item=items[i];if(!item)return;
    const caret=ta.selectionStart;
    ta.value=ta.value.slice(0,prefixStart)+item.value+ta.value.slice(caret);
    const pos=prefixStart+item.value.length;
    ta.focus();ta.setSelectionRange(pos,pos);
    hide();syncSqlEditor(ta);if(onInput)onInput(ta);
  };
  box.addEventListener('mousedown',e=>{
    const b=e.target.closest('[data-complete]');
    if(b){e.preventDefault();insert(Number(b.dataset.complete));}
  });
  ['paste','cut','drop'].forEach(ev=>ta.addEventListener(ev,e=>e.preventDefault()));
  ta.addEventListener('input',()=>{syncSqlEditor(ta);if(onInput)onInput(ta);show();});
  ta.addEventListener('focus',show);
  ta.addEventListener('click',show);
  ta.addEventListener('scroll',()=>syncSqlEditor(ta));
  ta.addEventListener('blur',()=>setTimeout(hide,140));
  ta.addEventListener('keydown',e=>{
    if(!box.hidden&&items.length){
      if(e.key==='ArrowDown'){e.preventDefault();index=(index+1)%items.length;paint();return;}
      if(e.key==='ArrowUp'){e.preventDefault();index=(index-1+items.length)%items.length;paint();return;}
      if(e.key==='Tab'||(e.key==='Enter'&&/[A-Za-z0-9_.]$/.test(ta.value.slice(0,ta.selectionStart)))){e.preventDefault();insert(index);return;}
      if(e.key==='Escape'){e.preventDefault();hide();return;}
    }
    if(e.ctrlKey&&e.code==='Space'){e.preventDefault();show();return;}
    if(e.key==='Tab'){
      e.preventDefault();
      const start=ta.selectionStart,end=ta.selectionEnd;
      if(e.shiftKey){
        const lineStart=ta.value.lastIndexOf('\n',start-1)+1;
        const segment=ta.value.slice(lineStart,end);
        const outdented=segment.replace(/^ {1,2}/gm,'');
        ta.value=ta.value.slice(0,lineStart)+outdented+ta.value.slice(end);
        ta.setSelectionRange(Math.max(lineStart,start-2),Math.max(lineStart,end-(segment.length-outdented.length)));
      }else if(start!==end&&ta.value.slice(start,end).includes('\n')){
        const segment=ta.value.slice(start,end);
        const indented=segment.replace(/^/gm,'  ');
        ta.value=ta.value.slice(0,start)+indented+ta.value.slice(end);
        ta.setSelectionRange(start,end+(indented.length-segment.length));
      }else{
        ta.value=ta.value.slice(0,start)+'  '+ta.value.slice(end);
        ta.setSelectionRange(start+2,start+2);
      }
      syncSqlEditor(ta);if(onInput)onInput(ta);
    }
  });
  syncSqlEditor(ta);
}

function openSandbox(){
  $('sandboxTables').innerHTML=TABLES.map(t=>'<button class="btn small chipbtn" type="button" data-sandbox-table="'+t+'">'+t+'</button>').join('');
  const ta=$('sandboxSql');
  ta.value=S.sandboxDraft||'SELECT * FROM artifacts;';
  syncSqlEditor(ta);
  showView('sandbox');
}
function runSandbox(){
  const sql=$('sandboxSql').value,res=$('sandboxResult');
  const fail=msg=>{res.innerHTML='<div class="errbox">'+esc(msg)+'</div>';$('sandboxStatus').textContent=msg;};
  if(!db){fail(sqlState==='failed'?'The SQL engine failed to load. Open a quest and press the reload SQL engine button.':'The SQL engine is still loading. Wait a moment and try again.');return;}
  const v=validateSql(sql);
  if(v.error){fail(v.error);return;}
  let r;
  try{r=execQuery(sql.replace(/;+\s*$/,''));}
  catch(e){
    const msg=explainSqlError(e.message||e);
    res.innerHTML='<div class="errbox">'+esc(msg)+'</div>';
    $('sandboxStatus').textContent=msg;
    recordHistory(sql,'Latihan bebas','error');
    return;
  }
  recordHistory(sql,'Latihan bebas','berhasil');
  const rowLabel=r.truncated?(MAX_ROWS+'+ baris, hasil dibatasi '+MAX_ROWS+' baris pertama'):(r.rows.length+' baris');
  res.innerHTML='<div class="resmeta"><span>'+rowLabel+'</span><span>'+r.ms.toFixed(1)+' ms</span><span>tidak dinilai</span></div>'+table(r);
  $('sandboxStatus').textContent='Query latihan berhasil. '+rowLabel+'.';
}
$('sandboxTables').addEventListener('click',e=>{
  const b=e.target.closest('[data-sandbox-table]');if(!b)return;
  const ta=$('sandboxSql');
  ta.value='SELECT * FROM '+b.dataset.sandboxTable+';';
  S.sandboxDraft=ta.value;save();syncSqlEditor(ta);ta.focus();
});
$('svBack').addEventListener('click',()=>{if(avail(S.current))openQuest(S.current);else showView('home');});
$('btnSandboxRun').addEventListener('click',runSandbox);
$('btnSandboxClear').addEventListener('click',()=>{
  const ta=$('sandboxSql');ta.value='SELECT * FROM ';S.sandboxDraft=ta.value;save();syncSqlEditor(ta);ta.focus();
});
$('btnSandboxHistory').addEventListener('click',openHistory);
$('btnSandboxSchema').addEventListener('click',()=>{renderSchema();openModal('mSchema');});
$('btnSandboxGlossary').addEventListener('click',openGlossary);
$('sandboxSql').addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();runSandbox();}});

const ERROR_BEASTS=[
 ['alamat','Salah Alamat','Nama tabel tidak ditemukan.'],
 ['bayangan','Bayangan Tanpa Nama','Nama kolom tidak ditemukan atau ambigu.'],
 ['kusut','Kusut','Sintaks query belum rapi.'],
 ['pemalsu','Pemalsu','Hasil query belum sesuai nilai yang dicari.'],
 ['kerumunan','Kerumunan','Jumlah baris hasil belum sesuai.'],
 ['penyusup','Penyusup','Kolom hasil belum sesuai berkas.']
];
function errorKind(msg,st){
  if(st==='nilai')return 'pemalsu';
  if(st==='baris')return 'kerumunan';
  if(st==='kolom')return 'penyusup';
  const m=String(msg||'').toLowerCase();
  if(m.includes('table'))return 'alamat';
  if(m.includes('column'))return 'bayangan';
  return 'kusut';
}
function recordErrorBeast(kind,q,sql){
  if(!S.errorLog)S.errorLog={};
  const now=Date.now(),e=S.errorLog[kind]||{count:0,driven:0,first:now,last:now,memories:[]};
  e.count++;e.last=now;e.memories=[{quest:q.id,sql:String(sql).slice(0,240),at:now}].concat(e.memories||[]).slice(0,3);
  S.errorLog[kind]=e;save();
}
function run(){
  if(!db||locked())return;
  const q=cur(),sql=$('sql').value;
  $('stamp').classList.remove('show');
  const res=$('result');
  const fail=msg=>{res.innerHTML='<div class="errbox">'+esc(msg)+'</div>';$('resultStatus').textContent=msg;};
  const v=validateSql(sql);
  if(v.error){fail(v.error);return;}
  let r;
  try{r=execQuery(sql.replace(/;+\s*$/,''));}
  catch(e){
    const msg=explainSqlError(e.message||e);
    res.innerHTML='<div class="errbox">'+esc(msg)+'</div><p class="note" style="margin-top:8px">Syntax errors do not count as an answer attempt.</p>';
    $('resultStatus').textContent=msg+' Syntax errors do not count as an answer attempt.';
    recordHistory(sql,'Quest '+q.id,'error');recordErrorBeast(errorKind(msg),q,sql);
    return;
  }
  thump();
  lastRun={sql:sql.replace(/;+\s*$/,''),r};
  const st=grade(r,keyResult(q),q.ordered);
  let newT=[];
  if(st==='benar'){
    newT=(QUEST_THREADS[q.id]||[]).filter(k=>!S.threads.includes(k));
    newT.forEach(k=>S.threads.push(k));
  }
  S.attempts[q.id]=(S.attempts[q.id]||0)+1;
  let label,cls,txt='',justSolved=null;
  if(st==='benar'){
    label='Jawaban benar';cls='ok';
    if(!S.solved[q.id]){
      const h=S.hints[q.id]||0,isClean=S.attempts[q.id]===1&&h===0;
      const pts=Math.max(Math.round(q.points/2),q.points-h*10);
      S.solved[q.id]={pts,clean:isClean,at:Date.now()};justSolved={pts,clean:isClean};if(active())S.nightSolved=true;
      if(isClean){S.streak++;S.best=Math.max(S.best,S.streak);}else S.streak=0;
      txt='Kasus bergerak maju. +'+pts+' poin'+(isClean?' dan rantai bersih bertambah.':'. Rantai bersih kembali ke 0 karena ada percobaan atau petunjuk sebelumnya.');
    }else txt='Quest ini sudah pernah kamu selesaikan, jadi poin tidak ditambah lagi.';
    if(active()){addMeter(-RIGHT);whisper(GOOD[Math.floor(Math.random()*GOOD.length)]);}
    celebrate();bell('correct');
  }else{
    cls='warn';
    if(st==='kolom'){label='Kolom belum sesuai';txt='Kolom hasilmu: '+(r.cols.join(', ')||'(kosong)')+'. Cocokkan dengan daftar Kolom hasil di atas, termasuk alias.';}
    if(st==='baris'){label='Jumlah baris belum sesuai';txt='Hasilmu '+(r.truncated?'lebih dari '+MAX_ROWS:r.rows.length)+' baris. Periksa kondisi WHERE, JOIN, GROUP BY, atau LIMIT.';}
    if(st==='nilai'){label='Nilai belum sesuai';txt='Kolom dan jumlah baris sudah pas, tapi ada isi atau urutan yang berbeda.';}
    recordErrorBeast(errorKind('',st),q,sql);bell('wrong');addMeter(WRONG);window.__wrongStreak=(window.__wrongStreak||0)+1;if(window.__wrongStreak>=3){window.__wrongStreak=0;jumpscare(true);}else{whisper(randomMsg());maybeScare();}if(locked())jumpscare(true);
  }
  save();
  let extra='';
  if(newT.length)extra='<p class="note" style="margin-top:10px;color:var(--red)">Benang merah baru di papan investigasi: '+newT.map(k=>k.replace('|',' + ')).join(', ')+'.</p>';
  let next='';
  if(st==='benar'&&q.id<QUESTS.length)next=' <button class="btn small primary" type="button" id="btnNext">Quest berikutnya</button>';
  if(st==='benar'&&q.id===QUESTS.length)next='<p class="note" style="margin-top:10px">Semua quest Sesi 1 selesai. Tutup modal ini untuk masuk ke babak Tuduhan Akhir.</p>';
  const rowLabel=r.truncated?(MAX_ROWS+'+ baris, hasil dibatasi '+MAX_ROWS+' baris pertama'):(r.rows.length+' baris');
  res.innerHTML='<div class="resmeta"><span>'+rowLabel+'</span><span>'+r.ms.toFixed(1)+' ms</span></div>'+table(r)+
    '<div class="status"><span class="pill '+cls+'">'+label+'</span><p class="statustxt">'+esc(txt)+next+'</p></div>'+extra;
  recordHistory(sql,'Quest '+q.id,st==='benar'?'benar':'belum tepat');
  $('resultStatus').textContent=label+'. '+txt+(newT.length?' Benang merah baru di papan investigasi: '+newT.map(k=>k.replace('|',' + ')).join(', ')+'.':'');
  renderAll();
  if(justSolved)setTimeout(()=>{if(!locked())openDone(q.id,justSolved);},calm?200:1100);
}
function openHint(){
  if(locked())return;
  const q=cur(),n=S.hints[q.id]||0;
  if(n>=3||hintsLeft()<=0)return;
  S.hints[q.id]=n+1;S.hintDay.n++;
  bell('alert');if(active()){addMeter(HINTC);thump();}
  save();renderAll();
}
function selectQuest(id){
  if(!avail(id))return;
  S.seen[id]=1;
  if(id!==S.current){
    S.current=id;
    $('result').innerHTML='<div class="empty">Jalankan query untuk melihat hasilnya di sini.</div>';
    $('stamp').classList.remove('show');
  }
  save();renderAll();
}
const BLN=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
function fmtDate(t){const w=wita(t);return w.d+' '+BLN[w.m]+' '+w.y;}
function syncNavActions(v){
  const box=$('navActions');if(!box)return;box.innerHTML='';
  const ids={home:'vHome',quest:'vQuest',board:'vBoard',accuse:'vAccuse',sandbox:'vSandbox',lead:'vLead',achievement:'vAchievement',bestiary:'vBestiary',cert:'vCert'};const view=$(ids[v]||'');
  if(!view)return;
  view.querySelectorAll('.viewbar button,.lead-head-actions button').forEach(btn=>{
    const clone=btn.cloneNode(true);clone.removeAttribute('id');clone.className='btn small';
    clone.addEventListener('click',()=>btn.click());box.appendChild(clone);
  });
}
function showView(v,push=true){
  if(push&&v!==curView){
    try{history.pushState({deadqueryView:v},'',location.href);}catch(e){}
  }
  curView=v;
  $('vLand').hidden=v!=='landing';$('vLogin').hidden=v!=='login';$('topbar').hidden=v==='landing'||v==='login';
  $('vHome').hidden=v!=='home';$('vQuest').hidden=v!=='quest';$('vBoard').hidden=v!=='board';
  $('vAccuse').hidden=v!=='accuse';$('vSandbox').hidden=v!=='sandbox';
  $('vLead').hidden=v!=='lead';$('vAchievement').hidden=v!=='achievement';
  $('vBestiary').hidden=v!=='bestiary';$('vCert').hidden=v!=='cert';
  document.body.classList.toggle('quest-view',v==='quest');document.body.classList.toggle('login-view',v==='login');document.body.classList.toggle('home-view',v==='home');syncNavActions(v);
  window.scrollTo(0,0);
}
try{history.replaceState({deadqueryView:curView},'',location.href);}catch(e){}
window.addEventListener('popstate',e=>{
  const v=e.state&&e.state.deadqueryView;
  if(v)showView(v,false);
});
function openBrief(id){
  const q=QUESTS[id-1];if(!q)return;
  const sesi=sessionOf(id),now=new Date(Date.now()+OFF);
  const stamp=pad(now.getUTCDate())+'-'+pad(now.getUTCMonth()+1)+'-'+now.getUTCFullYear()+' '+
    pad(now.getUTCHours())+':'+pad(now.getUTCMinutes())+':'+pad(now.getUTCSeconds());
  const kasus=sesi===1?'Kasus Ruang Ganti Karang Biru FC':'Peta yang Hilang di Museum';
  const intel=sesi===1
    ?'Database stadion menyimpan jejak korban, tersangka, lokasi, dan barang bukti. Satu query yang tepat bisa memisahkan alibi asli dari alibi palsu.'
    :'Database museum menyimpan jejak artefak, pengunjung, akses ruangan, dan pinjaman. Satu query yang tepat bisa menunjukkan siapa yang berkeliaran setelah museum tutup.';
  $('briefCrumb').textContent='Berkas investigasi / Sesi '+sesi;
  $('briefTitle').textContent=q.title;
  $('briefBody').innerHTML=
    '<div class="brief-rec"><span><i></i>REC</span><span>'+stamp+'</span></div>'+
    '<p class="brief-kicker">⚡ '+esc(kasus.toUpperCase())+' — QUEST '+q.id+'</p>'+
    '<p>'+esc(q.story)+'</p>'+
    '<p class="brief-section">🔎 Yang Kamu Tahu Sekarang:</p><hr>'+
    '<ul class="brief-list"><li>✓ Materi SQL: '+esc(q.concept)+'</li><li>✓ Nilai berkas: '+q.points+' poin</li><li>✓ Status: '+(S.solved[q.id]?'sudah selesai':'belum selesai')+'</li></ul><hr>'+
    '<p class="brief-section">👍 INTEL AWAL:</p><p>'+esc(intel)+'</p>'+
    '<p class="brief-section">⚠ MISI HARI INI:</p><p>'+esc(q.task)+'</p>'+
    '<div class="brief-foot">CAM 02 · PUTAR ULANG</div>';
  S.briefSeen[id]=1;
  if(id===1)S.introSeen=true;
  if(id===9)S.intro2Seen=true;
  save();openModal('mBrief');
}
function openQuest(id){
  if(!avail(id))return;
  selectQuest(id);showView('quest');
  if(!S.briefSeen[id])setTimeout(()=>openBrief(id),80);
}
/* ---------- Jumpscare ---------- */
const SCARE_MSGS=['AKU SUDAH DI SINI','JANGAN MENOLEH','KAMU TERLAMBAT','AKU MELIHATMU'];
let scareLast=0,scareTimer=0;
function maybeScare(){
  if(!S.scare||Date.now()-scareLast<8000)return;
  if(Math.random()<Math.min(.95,.65+S.meter/200))jumpscare();
}
function scareSound(){
  if(!S.sound)return;
  try{
    const c=getCtx(),t=c.currentTime;
    const comp=c.createDynamicsCompressor(),master=c.createGain();master.gain.value=.55;comp.connect(master);master.connect(c.destination);
    const nl=Math.floor(c.sampleRate*1.3),buf=c.createBuffer(1,nl,c.sampleRate),d=buf.getChannelData(0);
    for(let i=0;i<nl;i++)d[i]=Math.random()*2-1;
    const ns=c.createBufferSource();ns.buffer=buf;
    const bp=c.createBiquadFilter();bp.type='bandpass';bp.Q.value=1.4;bp.frequency.setValueAtTime(300,t);bp.frequency.exponentialRampToValueAtTime(3800,t+.5);
    const ng=c.createGain();ng.gain.setValueAtTime(0,t);ng.gain.linearRampToValueAtTime(.7,t+.03);ng.gain.exponentialRampToValueAtTime(.001,t+1.25);
    ns.connect(bp);bp.connect(ng);ng.connect(comp);ns.start(t);ns.stop(t+1.3);
    [0,7].forEach(det=>{
      const o=c.createOscillator(),g=c.createGain();o.type='sawtooth';o.detune.value=det*30;
      o.frequency.setValueAtTime(260,t);o.frequency.exponentialRampToValueAtTime(1500,t+.35);o.frequency.exponentialRampToValueAtTime(700,t+1.1);
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.22,t+.04);g.gain.exponentialRampToValueAtTime(.001,t+1.2);
      o.connect(g);g.connect(comp);o.start(t);o.stop(t+1.25);
    });
    const s=c.createOscillator(),sg=c.createGain();s.type='sine';s.frequency.setValueAtTime(70,t);s.frequency.exponentialRampToValueAtTime(28,t+.6);
    sg.gain.setValueAtTime(.9,t);sg.gain.exponentialRampToValueAtTime(.001,t+.7);s.connect(sg);sg.connect(comp);s.start(t);s.stop(t+.75);
  }catch(e){}
}
function jumpscare(test){
  if(!test&&(!S.scare||!active()))return;
  scareLast=Date.now();
  const el=$('scare');
  $('scareTxt').textContent=SCARE_MSGS[Math.floor(Math.random()*SCARE_MSGS.length)];
  el.classList.remove('go','out');el.hidden=false;void el.offsetWidth;el.classList.add('go');
  scareSound();
  try{if(navigator.vibrate)navigator.vibrate([80,40,160]);}catch(e){}
  clearTimeout(scareTimer);scareTimer=setTimeout(endScare,1700);
}
function endScare(){
  const el=$('scare');if(el.hidden)return;
  el.classList.add('out');setTimeout(()=>{el.hidden=true;el.classList.remove('go','out');},400);
}

/* ---------- Peta pixel gelap dengan senter ---------- */
const TS=16,MW=20,MH=12;
const HALL_DOORS=[{q:1,x:3,y:2},{q:2,x:7,y:2},{q:3,x:11,y:2},{q:4,x:15,y:2},{q:5,x:3,y:9},{q:6,x:7,y:9},{q:7,x:11,y:9},{q:8,x:15,y:9}];
const RDEF={
 1:{name:'Ruang Ganti Utama',floor:'#2b2530',clue:[12,6],ct:'body',props:[[3,2,6,1,'locker'],[14,2,3,1,'locker'],[5,5,7,1,'bench']]},
 2:{name:'Ruang Manajemen',floor:'#30271f',clue:[12,5],ct:'file',props:[[11,3,4,2,'desk'],[3,2,3,1,'shelf'],[4,6,3,2,'table']]},
 3:{name:'Ruang Kontrol CCTV',floor:'#1c2530',clue:[13,5],ct:'tape',props:[[4,2,10,1,'monitor'],[5,4,8,1,'desk']]},
 4:{name:'Ruang Forensik',floor:'#232a2c',clue:[8,7],ct:'bag',props:[[4,4,4,2,'table'],[10,4,4,2,'table']]},
 5:{name:'Dapur Katering',floor:'#2c2b21',clue:[13,7],ct:'bag',props:[[3,2,4,1,'stove'],[7,5,6,2,'table'],[14,2,3,1,'fridge']]},
 6:{name:'Ruang Medis',floor:'#1d2b2e',clue:[12,6],ct:'file',props:[[3,3,2,2,'bed'],[7,3,2,2,'bed'],[13,2,4,1,'shelf']]},
 7:{name:'Ruang Ganti Tamu',floor:'#232338',clue:[4,8],ct:'bag',props:[[3,2,14,1,'locker'],[5,5,4,1,'bench'],[11,5,4,1,'bench']]},
 8:{name:'Lapangan Latihan',floor:'#1d3322',clue:[9,5],ct:'ball',props:[[7,2,6,1,'goal'],[4,6,1,1,'cone'],[15,6,1,1,'cone']]}
};
const DIG={1:'010110010010111',2:'111001111100111',3:'111001111001111',4:'101101111001001',5:'111100111001111',6:'111100111101111',7:'111001010010010',8:'111101111101111',x:'101010101010101'};
const DIRS={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]};
const DANG={u:-Math.PI/2,d:Math.PI/2,l:Math.PI,r:0};
function buildGrid(room){
  const gd=[];for(let y=0;y<MH;y++)gd.push(new Array(MW).fill('#'));
  if(room==='hall'){
    for(let y=3;y<=8;y++)for(let x=1;x<=18;x++)gd[y][x]='.';
    HALL_DOORS.forEach(d=>{gd[d.y][d.x]='D';});
  }else{
    for(let y=2;y<=9;y++)for(let x=3;x<=16;x++)gd[y][x]='.';
    gd[10][9]='E';
    RDEF[room].props.forEach(p=>{for(let yy=p[1];yy<p[1]+p[3];yy++)for(let xx=p[0];xx<p[0]+p[2];xx++)gd[yy][xx]='P';});
  }
  return gd;
}
const GRIDS={hall:buildGrid('hall')};
for(let i=1;i<=8;i++)GRIDS[i]=buildGrid(i);

const MAPAPI={goto:null};
function initMap(){
  const cv=$('mapCv'),g=cv.getContext('2d');g.imageSmoothingEnabled=false;
  const lc=document.createElement('canvas');lc.width=320;lc.height=192;const l=lc.getContext('2d');
  const startOk=S.pos&&GRIDS[S.pos.room]&&GRIDS[S.pos.room][S.pos.y]&&GRIDS[S.pos.room][S.pos.y][S.pos.x]==='.';
  const M={room:startOk?S.pos.room:'hall'};
  const sx=startOk?S.pos.x:10,sy=startOk?S.pos.y:6;
  const P={x:sx,y:sy,px:sx,py:sy,dir:'d',ang:DANG.d,fr:0,path:[],run:false,aim:null};
  const G={x:18,y:10,t:0};
  const T={busy:false,phase:0,a:0,cb:null};
  const held=[];
  let override='',overrideUntil=0,lastStatus='',flickerUntil=0;
  const moving=()=>Math.abs(P.px-P.x)>.01||Math.abs(P.py-P.y)>.01;
  const inRoom=()=>typeof M.room==='number';
  const doorAt=(x,y)=>HALL_DOORS.find(d=>d.x===x&&d.y===y);
  function msg(t){override=t;overrideUntil=Date.now()+3500;}
  function persist(){S.pos={room:M.room,x:P.x,y:P.y};save();}
  function go(room,x,y,dir){
    if(T.busy)return;
    T.busy=true;T.phase=0;T.a=0;P.path=[];
    T.cb=()=>{
      M.room=room;P.x=P.px=x;P.y=P.py=y;P.dir=dir;P.ang=DANG[dir];G.t=0;G.x=room==='hall'?18:15;G.y=room==='hall'?7:8;
      persist();
      if(typeof room==='number'){selectQuest(room);msg('Quest '+room+' terbuka. Sorot ruangan dengan senter, cari petunjuk yang berpendar, lalu tekan E.');}
      else msg('Kembali ke lorong. Pilih pintu quest berikutnya.');
    };
  }
  function step(d){
    P.dir=d;const v=DIRS[d],nx=P.x+v[0],ny=P.y+v[1];
    if(nx<0||ny<0||nx>=MW||ny>=MH)return false;
    const c=GRIDS[M.room][ny][nx];
    if(c==='#'||c==='P')return false;
    if(c==='D'){const dd=doorAt(nx,ny);if(!avail(dd.q)){msg('Pintu quest '+dd.q+' terkunci. Selesaikan quest '+(dd.q-1)+' dulu.');return false;}}
    P.x=nx;P.y=ny;return true;
  }
  function nearClue(){
    if(!inRoom())return false;
    const c=RDEF[M.room].clue;return Math.max(Math.abs(c[0]-P.x),Math.abs(c[1]-P.y))<=1;
  }
  function toEditor(){
    if(locked())return;
    if(inRoom())openQuest(M.room);
    else msg('Masuk ke sebuah pintu quest dulu, lalu buka quest-nya.');
  }
  function examine(){
    if(locked())return;
    if(inRoom()&&nearClue()){S.clues[M.room]=1;save();renderMapStrip();renderDash();openClue(M.room);return;}
    msg(inRoom()?'Tidak ada benda yang bisa diperiksa di sini. Cari benda yang berpendar di ruangan.':'Masuk ke salah satu pintu quest untuk mencari bukti.');
  }
  function bfs(tx,ty){
    const gd=GRIDS[M.room];
    if(tx<0||ty<0||tx>=MW||ty>=MH)return [];
    const tc=gd[ty][tx];
    if(tc==='#'||tc==='P')return [];
    if(tc==='D'&&!avail(doorAt(tx,ty).q))return [];
    const key=(x,y)=>y*MW+x,prev={};prev[key(P.x,P.y)]=-1;const qu=[[P.x,P.y]];
    while(qu.length){
      const [x,y]=qu.shift();
      if(x===tx&&y===ty)break;
      for(const d in DIRS){
        const nx=x+DIRS[d][0],ny=y+DIRS[d][1];
        if(nx<0||ny<0||nx>=MW||ny>=MH||(key(nx,ny) in prev))continue;
        const c=gd[ny][nx];
        if(c==='#'||c==='P')continue;
        if((c==='D'||c==='E')&&!(nx===tx&&ny===ty))continue;
        if(c==='D'&&!avail(doorAt(nx,ny).q))continue;
        prev[key(nx,ny)]=key(x,y);qu.push([nx,ny]);
      }
    }
    if(!(key(tx,ty) in prev))return [];
    const out=[];let c=key(tx,ty);
    while(c!==key(P.x,P.y)&&c!==-1){out.unshift([c%MW,Math.floor(c/MW)]);c=prev[c];}
    return out;
  }

  /* input */
  const KEYS={ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r',w:'u',s:'d',a:'l',d:'r',W:'u',S:'d',A:'l',D:'r'};
  cv.addEventListener('keydown',e=>{
    P.run=e.shiftKey;
    const d=KEYS[e.key];
    if(d){e.preventDefault();P.path=[];if(!held.includes(d))held.push(d);return;}
    if(e.key==='e'||e.key==='E'||e.key==='Enter'){e.preventDefault();examine();}
    if(e.key==='q'||e.key==='Q'){e.preventDefault();openNav();}
  });
  cv.addEventListener('keyup',e=>{P.run=e.shiftKey;const d=KEYS[e.key];if(d){const i=held.indexOf(d);if(i>=0)held.splice(i,1);}});
  cv.addEventListener('blur',()=>{held.length=0;});
  cv.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch')return;
    const r=cv.getBoundingClientRect(),mx=(e.clientX-r.left)/r.width*320,my=(e.clientY-r.top)/r.height*192;
    P.aim=Math.atan2(my-(P.py*TS+8),mx-(P.px*TS+8));
  });
  cv.addEventListener('pointerleave',()=>{P.aim=null;});
  cv.addEventListener('click',e=>{
    cv.focus({preventScroll:true});
    if(locked()||T.busy)return;
    const r=cv.getBoundingClientRect(),tx=Math.floor((e.clientX-r.left)/r.width*MW),ty=Math.floor((e.clientY-r.top)/r.height*MH);
    P.path=bfs(tx,ty);
    if(!P.path.length&&GRIDS[M.room][ty]&&GRIDS[M.room][ty][tx]==='D'&&!avail(doorAt(tx,ty).q))msg('Pintu quest '+doorAt(tx,ty).q+' terkunci. Selesaikan quest '+(doorAt(tx,ty).q-1)+' dulu.');
  });
  document.querySelectorAll('.dpad button').forEach(b=>{
    const d=b.dataset.d,on=e=>{e.preventDefault();P.path=[];if(!held.includes(d))held.push(d);},off=()=>{const i=held.indexOf(d);if(i>=0)held.splice(i,1);};
    b.addEventListener('pointerdown',on);['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,off));
  });
  $('mapEnter').addEventListener('click',toEditor);
  $('mapExamine').addEventListener('click',examine);

  /* status teks */
  function status(){
    let room,sub='',t;
    if(inRoom()){
      const q=QUESTS[M.room-1];room=RDEF[M.room].name;sub='Quest '+q.id+' · '+qt(q);
      t=nearClue()?'<b>Petunjuk ditemukan.</b> Tekan E untuk memeriksanya.':'Kamu di <b>'+esc(room)+'</b>. Sorot ruangan dengan senter, cari benda yang berpendar, lalu tekan E. Pintu keluar ada di bawah.';
    }else{
      room='Lorong Servis';sub='Setiap pintu adalah satu quest';
      const d=HALL_DOORS.find(z=>Math.abs(z.x-P.x)+Math.abs(z.y-P.y)<=2);
      t='Kamu di <b>Lorong Servis</b>. Lorong gelap, nyalakan senter ke arah pintu bernomor dan melangkahlah masuk.';
      if(d){const q=QUESTS[d.q-1];t=avail(d.q)?'Pintu <b>quest '+d.q+'</b> ('+esc(qt(q))+'). Melangkah ke pintu untuk masuk.':'Pintu quest '+d.q+' terkunci. Selesaikan quest '+(d.q-1)+' dulu.';}
    }
    if(Date.now()<overrideUntil)t=esc(override);
    else if(active())t+=' Sang Pengintai bergerak di kegelapan.';
    $('hudRoom').textContent=room;$('hudSub').textContent=sub;
    if(t!==lastStatus){lastStatus=t;$('mapMsg').innerHTML=t;}
    $('mapEnter').disabled=locked()||!inRoom();
    $('mapExamine').disabled=locked()||!nearClue();
  }

  /* gambar */
  const px=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  function digit(ch,X,Y,c){const s=DIG[ch];for(let i=0;i<15;i++)if(s[i]==='1')px(X+(i%3),Y+Math.floor(i/3),1,1,c);}
  function drawTile(x,y,gd,floor){
    const c=gd[y][x],X=x*TS,Y=y*TS;
    if(c==='#'){
      px(X,Y,TS,TS,'#2c2a36');
      if(y>0&&gd[y-1][x]!=='#')px(X,Y,TS,2,'#4a475c');
      if(y<MH-1&&gd[y+1][x]!=='#')px(X,Y+TS-3,TS,3,'#18171f');
      return;
    }
    px(X,Y,TS,TS,floor);
    if((x+y)%2)px(X,Y,TS,TS,'rgba(255,255,255,.03)');
    if(M.room===8&&(x*7+y*3)%5===0){px(X+4,Y+5,1,3,'#2e5a35');px(X+10,Y+10,1,3,'#2e5a35');}
  }
  function drawDoor(x,y,locked_,exit_){
    const X=x*TS,Y=y*TS;
    px(X+1,Y,14,16,'#3b2416');px(X+2,Y+1,12,15,exit_?'#4a5a52':'#6a4631');
    px(X+4,Y+3,8,5,exit_?'#3b4a43':'#573726');px(X+4,Y+9,8,5,exit_?'#3b4a43':'#573726');
    px(X+11,Y+8,2,2,'#e3b24f');
    if(locked_){px(X+1,Y,14,16,'rgba(0,0,0,.5)');px(X+6,Y+7,4,4,'#8a8a96');px(X+7,Y+5,2,2,'#8a8a96');}
  }
  function drawProp(p){
    const X=p[0]*TS,Y=p[1]*TS,W=p[2]*TS,H=p[3]*TS,w=p[2];
    switch(p[4]){
      case 'locker':px(X,Y,W,H,'#46505f');px(X,Y,W,2,'#6a7688');for(let i=0;i<w;i++){px(X+i*TS+2,Y+3,12,H-5,'#3a4351');px(X+i*TS+11,Y+Math.floor(H/2),2,3,'#9aa4b4');}break;
      case 'bench':px(X,Y+4,W,H-7,'#6b4a2f');px(X,Y+4,W,2,'#8b6240');px(X+2,Y+H-3,2,3,'#3a2718');px(X+W-4,Y+H-3,2,3,'#3a2718');break;
      case 'desk':px(X,Y,W,H,'#5a3d28');px(X,Y,W,3,'#7a5538');px(X+4,Y+5,6,4,'#d8d0c0');break;
      case 'shelf':px(X,Y,W,H,'#4a3a2a');for(let i=0;i<W;i+=4)px(X+i,Y+3,3,H-5,['#8f3b3b','#3b6a8f','#8f7a3b','#4a8f5c'][(i/4)%4]);break;
      case 'table':px(X,Y,W,H,'#8a909a');px(X,Y,W,2,'#b4bac4');px(X,Y+H-3,W,3,'#5c616b');break;
      case 'monitor':px(X,Y,W,H,'#10161c');for(let i=0;i<w;i++){px(X+i*TS+2,Y+2,12,10,'#16402f');px(X+i*TS+3,Y+4,6,1,'#2fe0a0');px(X+i*TS+3,Y+7,9,1,'#2fe0a0');}break;
      case 'bed':px(X,Y,W,H,'#cdd5dc');px(X,Y+H-5,W,5,'#9fb0bd');px(X+2,Y+2,W-4,7,'#eef2f5');break;
      case 'stove':px(X,Y,W,H,'#2b2b31');for(let i=0;i<w;i++){px(X+i*TS+3,Y+4,4,4,'#a33a2a');px(X+i*TS+9,Y+4,4,4,'#a33a2a');}break;
      case 'fridge':px(X,Y,W,H,'#b8c4cc');px(X,Y,W,2,'#e0e8ee');for(let i=0;i<w;i++)px(X+i*TS+13,Y+4,2,6,'#6a7580');break;
      case 'goal':px(X,Y+2,2,14,'#e8e8ea');px(X+W-2,Y+2,2,14,'#e8e8ea');px(X,Y+2,W,2,'#e8e8ea');for(let i=4;i<W-2;i+=5)px(X+i,Y+4,1,12,'rgba(255,255,255,.18)');break;
      case 'cone':px(X+4,Y+4,8,10,'#e0762f');px(X+6,Y+7,4,2,'#f5f5f5');break;
    }
  }
  function drawClue(ts){
    const c=RDEF[M.room].clue,X=c[0]*TS,Y=c[1]*TS,t=RDEF[M.room].ct;
    const pulse=calm?1:(.7+.3*Math.sin(ts/280));
    if(t==='body'){px(X+3,Y+1,6,5,'#e8e2d6');px(X+4,Y+2,4,3,'#2b2530');px(X+3,Y+6,10,9,'#e8e2d6');px(X+4,Y+7,8,7,'#2b2530');px(X+6,Y+9,3,3,'rgba(226,59,78,'+(.5+.4*pulse)+')');}
    else if(t==='file'){px(X+3,Y+3,10,11,'#e8dfc8');px(X+5,Y+6,6,1,'#7a7468');px(X+5,Y+9,6,1,'#7a7468');px(X+3,Y+3,10,2,'#c94a5a');}
    else if(t==='tape'){px(X+2,Y+4,12,9,'#15151a');px(X+4,Y+6,3,3,'#9aa0b0');px(X+9,Y+6,3,3,'#9aa0b0');px(X+4,Y+11,8,1,'#c94a5a');}
    else if(t==='bag'){px(X+3,Y+4,10,9,'rgba(220,235,245,'+(.35+.25*pulse)+')');px(X+6,Y+7,4,4,'#e8e8f0');px(X+3,Y+4,10,1,'#fff');}
    else{px(X+4,Y+4,8,8,'#f2f2f2');px(X+3,Y+5,10,6,'#f2f2f2');px(X+7,Y+7,3,3,'#222');}
  }
  function drawPlate(d){
    const px0=d.x*TS,py0=(d.y===2?1:10)*TS,ok=avail(d.q),done=!!S.solved[d.q];
    const col=done?'#6cd39a':(ok?'#e23b4e':'#555563');
    px(px0+3,py0+4,10,8,col);px(px0+4,py0+5,8,6,'#0d0d11');
    digit(ok?d.q:'x',px0+6,py0+6,done?'#6cd39a':(ok?'#ffffff':'#8a8a96'));
    return [px0+8,py0+8,col];
  }
  function detective(){
    const X=Math.round(P.px*TS),Y=Math.round(P.py*TS)-1,m=moving(),f=m?Math.floor(P.fr)%2:0;
    px(X+3,Y+14,10,2,'rgba(0,0,0,.4)');
    px(X+4,Y+8,8,5,'#9d2233');px(X+7,Y+8,2,5,'#6c1623');
    px(X+(f?5:4),Y+13,3,2,'#17171c');px(X+9,Y+13,3,2,'#17171c');
    px(X+5,Y+4,6,4,'#e0b894');
    px(X+4,Y+3,8,1,'#15151a');px(X+5,Y+1,6,2,'#15151a');px(X+5,Y+2,6,1,'#9d2233');
    if(P.dir==='d'){px(X+6,Y+5,1,1,'#15151a');px(X+9,Y+5,1,1,'#15151a');}
    if(P.dir==='l')px(X+6,Y+5,1,1,'#15151a');
    if(P.dir==='r')px(X+9,Y+5,1,1,'#15151a');
    /* senter */
    if(P.dir==='r'){px(X+11,Y+9,4,2,'#9aa4b4');px(X+15,Y+9,1,2,'#ffe9a8');}
    else if(P.dir==='l'){px(X+1,Y+9,4,2,'#9aa4b4');px(X,Y+9,1,2,'#ffe9a8');}
    else if(P.dir==='d'){px(X+10,Y+10,2,4,'#9aa4b4');px(X+10,Y+14,2,1,'#ffe9a8');}
    else{px(X+10,Y+5,2,4,'#9aa4b4');px(X+10,Y+4,2,1,'#ffe9a8');}
  }
  function ghost(ts){
    const X=Math.round(G.x*TS),Y=Math.round(G.y*TS)-1;
    g.globalAlpha=.92;
    px(X+3,Y+1,10,11,'#040405');px(X+4,Y+2,8,3,'#15151a');
    px(X+5,Y+5,2,2,'#e23b4e');px(X+9,Y+5,2,2,'#e23b4e');
    const w=Math.floor(ts/220)%2;
    for(let i=0;i<5;i++)px(X+3+i*2,Y+12+((i+w)%2),2,2,'#040405');
    g.globalAlpha=1;
  }
  function lighting(ts,lights){
    l.globalCompositeOperation='source-over';
    l.clearRect(0,0,320,192);
    l.fillStyle='rgba(0,0,0,.975)';l.fillRect(0,0,320,192);
    l.globalCompositeOperation='destination-out';
    const cx=P.px*TS+8,cy=P.py*TS+8;
    let k=1;
    if(!calm){
      k=1+.025*Math.sin(ts/90);
      if(active()){
        k+=.04*Math.sin(ts/47)*(S.meter/100+.2);
        if(Date.now()>flickerUntil&&Math.random()<(S.meter/100)*.01+.0015)flickerUntil=Date.now()+90+Math.random()*140;
        if(Date.now()<flickerUntil)k*=.35;
      }
    }
    const beam=(half,R,a)=>{
      const gr=l.createRadialGradient(cx,cy,3,cx,cy,R*k);
      gr.addColorStop(0,'rgba(0,0,0,'+a+')');gr.addColorStop(.6,'rgba(0,0,0,'+(a*.75)+')');gr.addColorStop(1,'rgba(0,0,0,0)');
      l.fillStyle=gr;l.beginPath();l.moveTo(cx,cy);l.arc(cx,cy,R*k,P.ang-half,P.ang+half);l.closePath();l.fill();
    };
    beam(.85,70,.32);beam(.5,92,.98);
    const am=l.createRadialGradient(cx,cy,2,cx,cy,22*k);
    am.addColorStop(0,'rgba(0,0,0,.9)');am.addColorStop(1,'rgba(0,0,0,0)');
    l.fillStyle=am;l.beginPath();l.arc(cx,cy,22*k,0,7);l.fill();
    lights.forEach(o=>{
      const gr=l.createRadialGradient(o[0],o[1],1,o[0],o[1],o[2]);
      gr.addColorStop(0,'rgba(0,0,0,'+o[3]+')');gr.addColorStop(1,'rgba(0,0,0,0)');
      l.fillStyle=gr;l.beginPath();l.arc(o[0],o[1],o[2],0,7);l.fill();
    });
    g.drawImage(lc,0,0);
    /* tint hangat senter */
    g.save();g.globalCompositeOperation='lighter';
    const tg=g.createRadialGradient(cx,cy,4,cx,cy,90*k);
    tg.addColorStop(0,'rgba(255,214,140,.16)');tg.addColorStop(1,'rgba(255,214,140,0)');
    g.fillStyle=tg;g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,90*k,P.ang-.5,P.ang+.5);g.closePath();g.fill();
    g.restore();
  }
  function draw(ts){
    const gd=GRIDS[M.room],hall=M.room==='hall',floor=hall?'#1b1b21':RDEF[M.room].floor;
    for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)drawTile(x,y,gd,floor);
    const lights=[];
    if(hall){
      px(1*TS,5*TS,18*TS,2*TS,'#3a1a22');px(1*TS,5*TS,18*TS,1,'#5a2a34');px(1*TS,7*TS-1,18*TS,1,'#241016');
      HALL_DOORS.forEach(d=>{
        drawDoor(d.x,d.y,!avail(d.q),false);
        const p=drawPlate(d);lights.push([p[0],p[1],14,.7]);
      });
      [5,9,13,17].forEach(x=>{[2,9].forEach(y=>{
        const X=x*TS,Y=y*TS,top=y===2;
        px(X+5,Y+(top?9:3),6,4,'#8a6a2a');px(X+6,Y+(top?10:4),4,2,'#ffe9a8');
        lights.push([X+8,top?Y+16:Y,30,.5]);
      });});
    }else{
      const rd=RDEF[M.room];
      rd.props.forEach(drawProp);
      drawDoor(9,10,false,true);
      px(9*TS+4,11*TS+3,8,2,'#6cd39a');px(9*TS+6,11*TS+5,4,2,'#6cd39a');
      lights.push([9*TS+8,10*TS+8,14,.55]);
      px(9*TS+5,1*TS+8,6,4,'#8a6a2a');px(9*TS+6,1*TS+9,4,2,'#ffe9a8');lights.push([9*TS+8,2*TS,26,.4]);
      drawClue(ts);
      const c=rd.clue;lights.push([c[0]*TS+8,c[1]*TS+8,calm?14:12+3*Math.sin(ts/280),.85]);
    }
    if(active())ghost(ts);
    detective();
    lighting(ts,lights);
    if(T.busy){g.fillStyle='rgba(0,0,0,'+T.a+')';g.fillRect(0,0,320,192);}
  }

  /* update */
  let last=0,sinceSave=0,stT=0;
  function update(dt){
    if(T.busy){
      if(T.phase===0){T.a+=dt/.22;if(T.a>=1){T.a=1;T.cb();T.phase=1;}}
      else{T.a-=dt/.22;if(T.a<=0){T.a=0;T.busy=false;}}
    }else if(!locked()){
      if(moving()){
        const sp=(P.run?10.5:6.5)*dt;
        P.px+=Math.sign(P.x-P.px)*Math.min(sp,Math.abs(P.x-P.px));
        P.py+=Math.sign(P.y-P.py)*Math.min(sp,Math.abs(P.y-P.py));
        P.fr+=dt*9;
        if(!moving()){P.px=P.x;P.py=P.y;sinceSave=1;}
      }else{
        const c=GRIDS[M.room][P.y][P.x];
        if(c==='D'){const dd=doorAt(P.x,P.y);if(dd)go(dd.q,9,9,'u');}
        else if(c==='E'){const dd=HALL_DOORS.find(z=>z.q===M.room);go('hall',dd.x,dd.y===2?3:8,dd.y===2?'d':'u');}
        else if(held.length)step(held[held.length-1]);
        else if(P.path.length){const n=P.path.shift();const dx=n[0]-P.x,dy=n[1]-P.y;P.dir=dx>0?'r':dx<0?'l':dy>0?'d':'u';P.x=n[0];P.y=n[1];}
      }
    }
    if(P.aim!==null&&!T.busy){const a=P.aim;P.dir=Math.abs(Math.cos(a))>Math.abs(Math.sin(a))?(Math.cos(a)>0?'r':'l'):(Math.sin(a)>0?'d':'u');}
    const tg=P.aim!==null?P.aim:DANG[P.dir],df=((tg-P.ang+Math.PI*3)%(Math.PI*2))-Math.PI;
    P.ang+=df*Math.min(1,dt*14);
    if(sinceSave&&!moving()){persist();sinceSave=0;}
    if(active()){
      const hall=M.room==='hall',b=hall?[1,18,3,8]:[3,16,2,9];
      const cs=[[b[0],b[2]],[b[1],b[2]],[b[0],b[3]],[b[1],b[3]]];let far=cs[0],fd=-1;
      cs.forEach(c=>{const d=Math.abs(c[0]-P.x)+Math.abs(c[1]-P.y);if(d>fd){fd=d;far=c;}});
      const t=Math.min(.92,S.meter/100*.92),tx=far[0]+(P.px-far[0])*t,ty=far[1]+(P.py-far[1])*t;
      G.x+=(tx-G.x)*Math.min(1,dt*1.4);G.y+=(ty-G.y)*Math.min(1,dt*1.4);
    }
    stT+=dt;if(stT>.25){stT=0;status();}
  }
  function loop(ts){
    const dt=Math.min(.05,(ts-last)/1000||0);last=ts;
    update(dt);
    if(S.mode==='map'&&curView==='home')draw(ts);
    requestAnimationFrame(loop);
  }
  MAPAPI.goto=function(q){
    if(locked()||T.busy||!avail(q))return;
    if(M.room===q)return;
    go(q,9,9,'u');
  };
  status();requestAnimationFrame(loop);
}

/* ---------- Konten tambahan: selesai, koran, navigasi, catatan, dasbor ---------- */
const TOTALPTS=QUESTS.reduce((a,q)=>a+q.points,0);
const REVEAL={
 1:'Dua korban, satu pola: keduanya meminum sesuatu di ruang ganti. Gilang selamat karena hanya menyesap sedikit.',
 2:'Empat orang dalam punya akses kartu ke ruang ganti: Rendra, Sinta, Tomi, dan Hendra.',
 3:'Ruang Ganti Utama tidak punya kamera aktif. Siapa pun yang masuk tidak terekam.',
 4:'Residu putih di dasar botol minum menunjukkan racun masuk lewat minuman Bram.',
 5:'Tiga nama muncul berulang di barang bukti: Tomi, Lukas, dan Rendra.',
 6:'Enam dari sepuluh bukti menumpuk di Ruang Ganti Utama. Sisanya tersebar di empat titik lain.',
 7:'Tiga barang terberat: jejak sepatu, botol minum, dan termos. Pola sol pada jejak sepatu cocok dengan sepatu ofisial pertandingan.',
 8:'Rendra dan Tomi: alibi belum terverifikasi dan terakhir terlihat di titik buta kamera.',
 9:'Koleksi museum terbagi dalam lima kategori: Senjata, Dokumen, Perhiasan, Tekstil, dan Keramik.',
 10:'Dua artefak bernama kris: pusaka asli dan kris latihan tari. Kilau yang dilihat saksi belum tentu pusakanya.',
 11:'Dua pinjaman belum kembali: Peta Pelabuhan Kuno oleh Dimas Prawira dan Guci Dinasti Pesisir oleh Citra Nadia.',
 12:'Ruang Arsip menolak akses empat kali, paling sering dibanding ruangan lain. Ada yang berulang kali mencoba masuk.',
 13:'Empat artefak tidak punya catatan pinjaman sama sekali. Daftar lengkap menunjukkan Peta Pelabuhan Kuno berstatus Dipinjam.',
 14:'Tiga artefak masuk kelas Sangat berharga, termasuk Peta Pelabuhan Kuno senilai 620.',
 15:'Dua pengunjung masih mengakses ruangan setelah museum tutup: Dimas Prawira tiga kali dan Eko Saputra dua kali.',
 16:'Dimas Prawira masuk Ruang Arsip tiga kali setelah tutup dan meminjam Peta Pelabuhan Kuno yang belum kembali. Dialah nama di balik peta yang hilang.'
};
const CLUE={
 1:'Garis kapur membentuk siluet Bram di lantai. Ada busa kering di sudut bibirnya dan sebuah botol minum tergeletak di dekat tangannya.',
 2:'Map kontrak Bram terbuka di meja manajer. Satu halaman tentang perpanjangan kontrak telah dirobek.',
 3:'Kaset rekaman CCTV Ruang Ganti Utama kosong. Kamera di sana dimatikan sejak sore.',
 4:'Kantong bukti berisi botol minum klub dengan residu putih di dasarnya.',
 5:'Di tempat sampah dapur tergeletak bungkus serbuk putih. Koki Lukas menyebutnya garam khusus.',
 6:'Rekam medis Gilang mencatat gejala keracunan ringan. Ia hanya menyesap sedikit dari botol yang sama.',
 7:'Di kolong bangku ada sepatu berlumpur dengan pola sol yang jelas, tanpa pemilik.',
 8:'Bola latihan dengan jadwal jaga tertempel: ada celah dua belas menit tanpa penjaga di sisi barat lapangan.'
};
let lastRun=null,doneQ=0,clueRoom=0;
function gradeInfo(){const done=QUESTS.filter(q=>S.solved[q.id]);const max=done.reduce((a,q)=>a+q.points,0);const pct=max?Math.round(totalPoints()/max*100):0;return{pct,g:pct>=90?'A':pct>=80?'B':pct>=70?'C':pct>=60?'D':'E'};}
function renderMapStrip(){
  $('msPts').textContent=totalPoints();
  $('msSolved').textContent=solvedCount()+'/'+QUESTS.length;
  $('msClues').textContent=Object.keys(S.clues).length+'/'+QUESTS.length;
}
function renderPinned(){
  const ids=QUESTS.filter(q=>S.solved[q.id]);
  $('pinnedGrid').innerHTML=ids.length?ids.map(q=>{
    const s=S.solved[q.id];
    return '<article class="pcard"><span class="pin"></span><p class="pk">Sesi '+sessionOf(q.id)+' · Quest '+q.id+'</p><h3>'+esc(q.title)+'</h3><p class="pr">'+esc(REVEAL[q.id])+'</p><div class="pf"><span>'+(s.at?fmtDate(s.at):'')+'</span>'+(s.clean?'<span class="stampb">BERSIH</span>':'')+'</div></article>';
  }).join(''):'<p class="corkempty2">Belum ada bukti tersemat. Selesaikan quest untuk menyematkan buktinya di sini.</p>';
}
/* ---------- Paket Gameplay: lencana, tuduhan akhir, sertifikat, main ulang ---------- */
function cleanCount(){return Object.values(S.solved).filter(v=>v.clean).length;}
function badgeStates(){
  const all=solvedCount()===QUESTS.length;
  const noteCount=Object.values(S.notes).filter(t=>String(t).trim()).length;
  return [
   {id:'first',title:'Penyidik Pemula',desc:'Selesaikan quest pertama',on:solvedCount()>=1},
   {id:'streak',title:'Rantai Bersih',desc:'3 quest bersih berturut-turut',on:S.best>=3},
   {id:'clues',title:'Pemburu Bukti',desc:'Periksa 4 benda di peta',on:Object.keys(S.clues).length>=4},
   {id:'threads',title:'Benang Lengkap',desc:'Rentangkan keempat benang merah',on:S.threads.length>=4},
   {id:'night',title:'Tahan Malam',desc:'Selesaikan quest saat Sang Pengintai aktif',on:!!S.nightSolved},
   {id:'closed',title:'Kasus Ditutup',desc:'Selesaikan semua quest',on:all},
   {id:'notes',title:'Pencatat Ulung',desc:'Tulis catatan untuk 3 quest berbeda',on:noteCount>=3},
   {id:'deduksi',title:'Deduksi Tajam',desc:'Skor Tuduhan Akhir minimal 70',on:!!(S.accusation&&S.accusation.score>=70)},
   {id:'sempurna',title:'Deduksi Sempurna',desc:'Skor Tuduhan Akhir minimal 90',on:!!(S.accusation&&S.accusation.score>=90)},
   {id:'berkas-baru',title:'Berkas Baru',desc:'Selesaikan quest pertama Sesi 2',on:!!S.solved[9]},
   {id:'sesi2',title:'Penutup Museum',desc:'Selesaikan semua quest Sesi 2',on:sessionSolved(2)===8},
   {id:'cte',title:'Ahli CTE',desc:'Selesaikan quest terakhir Sesi 2 dengan bersih',on:!!(S.solved[16]&&S.solved[16].clean)}
  ];
}
let confirmResolver=null;
function askConfirm(title,text,okText){
  return new Promise(resolve=>{
    confirmResolver=resolve;
    $('confirmTitle').textContent=title;
    $('confirmText').textContent=text;
    $('confirmOk').textContent=okText||'Lanjutkan';
    openModal('mConfirm');
  });
}
function settleConfirm(value){
  $('mConfirm').hidden=true;
  if(confirmResolver){const resolve=confirmResolver;confirmResolver=null;resolve(value);}
}
function showToast(label,title,desc){
  bell('alert');
  const wrap=$('toastWrap');if(!wrap)return;
  const el=document.createElement('div');
  el.className='toast';el.setAttribute('role','status');
  el.innerHTML='<small>'+esc(label)+'</small><b>'+esc(title)+'</b><span>'+esc(desc)+'</span><button type="button" aria-label="Tutup notifikasi">&times;</button>';
  const remove=()=>{if(el.parentNode)el.parentNode.removeChild(el);};
  el.querySelector('button').addEventListener('click',remove);
  wrap.appendChild(el);
  setTimeout(remove,5600);
}
function checkBadgeUnlocks(){
  const earned=badgeStates().filter(b=>b.on);
  if(!S.badgesInit){
    S.badgesSeen=earned.map(b=>b.id);S.badgesInit=true;save();return;
  }
  const fresh=earned.filter(b=>!S.badgesSeen.includes(b.id));
  if(!fresh.length)return;
  fresh.forEach(b=>S.badgesSeen.push(b.id));
  save();
  fresh.forEach(b=>showToast('Lencana terbuka',b.title,b.desc));
}

const ACCUSE_SUSPECTS=[
 [1,'Rendra Wibisono','Manajer Klub · orang dalam'],
 [2,'Sinta Ambarwati','Dokter Tim · orang dalam'],
 [3,'Tomi Ardiansyah','Kapten Tim · orang dalam'],
 [4,'Lukas Handoko','Koki Katering · orang luar'],
 [5,'Mira Kusuma','Jurnalis Olahraga · orang luar'],
 [6,'Yoga Prasetya','Petugas Kebersihan · orang luar'],
 [7,'Hendra Basuki','Ofisial Pertandingan · orang dalam']
];
const ACCUSE_MOTIVES=[
 ['dicoret','Dicoret dari susunan pemain'],
 ['kontrak','Berselisih soal kontrak'],
 ['utang','Utang kepada korban'],
 ['dipecat','Dipecat dan kehilangan pekerjaan'],
 ['berita','Mengejar berita eksklusif'],
 ['taruhan','Utang taruhan']
];
const ACCUSE_EVIDENCE=[
 [1,'Botol minum klub'],[2,'Sarung tangan lateks'],[3,'Catatan jadwal minum'],
 [4,'Kunci lemari nomor 12'],[5,'Bungkus serbuk putih'],[6,'Rekaman telepon manajer'],
 [7,'Jejak sepatu berlumpur'],[8,'Termos kosong'],[9,'Tutup botol retak'],[10,'Handuk bernoda']
];
const ACCUSE_KEY={main:3,accomplices:[4,1],motive:'dicoret',evidence:[1,5,3]};
function endingForScore(score){
  if(score>=90)return{title:'Kasus Ditutup Sempurna',text:'Rantai racunmu tepat dari pelaku utama sampai bukti kuncinya. Berkas ini layak masuk arsip terbaik akademi.'};
  if(score>=70)return{title:'Kasus Ditutup',text:'Tuduhanmu cukup kuat untuk menutup kasus, meski masih ada celah kecil yang dicatat kapten polisi.'};
  if(score>=40)return{title:'Kasus Ditutup dengan Celah',text:'Sebagian rantai racun berhasil kamu buktikan, tetapi beberapa nama atau bukti masih meleset. Koran penutup akan menunjukkan susunan sebenarnya.'};
  return{title:'Berkas Dikembalikan',text:'Tuduhanmu belum cukup kuat dan kapten polisi mengembalikan berkasnya. Baca koran penutup, pelajari celahnya, lalu main ulang Sesi 1 untuk mengejar deduksi yang lebih tajam.'};
}
function scoreAccusation(sel){
  const main=sel.main===ACCUSE_KEY.main?40:0;
  const accCorrect=(sel.accomplices||[]).filter(id=>ACCUSE_KEY.accomplices.includes(id)).length;
  const accWrong=(sel.accomplices||[]).filter(id=>!ACCUSE_KEY.accomplices.includes(id)).length;
  const accomplices=Math.max(0,Math.min(30,accCorrect*15-accWrong*10));
  const motive=sel.motive===ACCUSE_KEY.motive?10:0;
  const evCorrect=(sel.evidence||[]).filter(id=>ACCUSE_KEY.evidence.includes(id)).length;
  const evWrong=(sel.evidence||[]).filter(id=>!ACCUSE_KEY.evidence.includes(id)).length;
  const evidence=Math.max(0,Math.min(20,Math.round(evCorrect*(20/3)-evWrong*5)));
  const score=main+accomplices+motive+evidence;
  return{score,parts:{main,accomplices,motive,evidence},ending:endingForScore(score).title};
}
function updateBestResult(){
  if(!S.accusation)return;
  const cand={points:totalPoints(),accusationScore:S.accusation.score,clean:cleanCount(),at:Date.now()};
  const old=S.bestResult;
  if(!old||cand.accusationScore>old.accusationScore||(cand.accusationScore===old.accusationScore&&cand.points>old.points)){
    S.bestResult=cand;
  }
}
let accuseArm=false;
function accuseName(id){const x=ACCUSE_SUSPECTS.find(v=>v[0]===id);return x?x[1]:'-';}
function accuseEvidenceName(id){const x=ACCUSE_EVIDENCE.find(v=>v[0]===id);return x?x[1]:'-';}
function accuseMotiveName(id){const x=ACCUSE_MOTIVES.find(v=>v[0]===id);return x?x[1]:'-';}
function accuseResultHtml(a){
  const scored=scoreAccusation(a),end=endingForScore(a.score);
  return '<div class="accuse-result">'+
   '<p class="label">Hasil deduksi</p><div class="accuse-score">'+a.score+'<span style="font-size:1.2rem;color:var(--mute)"> / 100</span></div>'+
   '<h3 class="qtitle" style="margin-top:8px">'+esc(end.title)+'</h3><p class="story">'+esc(end.text)+'</p>'+
   '<div class="scoreparts">'+
    '<div class="scorepart"><small>Pelaku utama</small><b>'+scored.parts.main+' / 40</b></div>'+
    '<div class="scorepart"><small>Kaki tangan</small><b>'+scored.parts.accomplices+' / 30</b></div>'+
    '<div class="scorepart"><small>Motif</small><b>'+scored.parts.motive+' / 10</b></div>'+
    '<div class="scorepart"><small>Bukti kunci</small><b>'+scored.parts.evidence+' / 20</b></div>'+
   '</div>'+
   '<p class="note">Tuduhanmu: <b>'+esc(accuseName(a.main))+'</b> sebagai pelaku utama, dibantu <b>'+a.accomplices.map(accuseName).map(esc).join('</b> dan <b>')+'</b>, dengan motif “'+esc(accuseMotiveName(a.motive))+'”. Bukti pilihanmu: '+a.evidence.map(accuseEvidenceName).map(esc).join(', ')+'.</p>'+
   '<div class="accuse-actions" style="margin-top:16px">'+
    '<button class="btn" type="button" data-accuse-act="home">Kembali ke beranda</button>'+
    '<button class="btn" type="button" data-accuse-act="cert">Lihat sertifikat</button>'+
    '<button class="btn primary" type="button" data-accuse-act="news">Baca koran penutup</button>'+
   '</div></div>';
}
function renderAccuse(){
  const body=$('accuseBody'),all=sessionSolved(1)===8;
  accuseArm=false;
  if(S.accusation){body.innerHTML=accuseResultHtml(S.accusation);return;}
  if(!all){
    body.innerHTML='<div class="accuse-result"><h3 class="qtitle">Berkas belum lengkap</h3><p class="story">Tuduhan Akhir terbuka setelah semua quest Sesi 1 selesai. Progres Sesi 1 kamu sekarang '+sessionSolved(1)+' dari 8 quest.</p><div class="accuse-actions"><button class="btn primary" type="button" data-accuse-act="home">Kembali ke beranda</button></div></div>';
    return;
  }
  const d=S.accuseDraft||{main:0,accomplices:[],motive:'',evidence:[]};
  const choice=(type,name,value,title,sub,checked,disabled)=>
    '<label class="choice"><input type="'+type+'" name="'+name+'" value="'+esc(value)+'"'+(checked?' checked':'')+(disabled?' disabled':'')+'><span><b>'+esc(title)+'</b>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</span></label>';
  body.innerHTML='<form class="accuse-form" id="accuseForm">'+
   '<fieldset><legend>1. Pelaku utama</legend><p class="qhelp">Siapa yang memasukkan racun ke botol minum Bram Santoso?</p><div class="choicegrid">'+
    ACCUSE_SUSPECTS.map(x=>choice('radio','accMain',x[0],x[1],x[2],d.main===x[0],false)).join('')+'</div></fieldset>'+
   '<fieldset><legend>2. Kaki tangan</legend><p class="qhelp">Pilih tepat <b>2 orang</b> yang membantu rantai racun itu. <span id="accCount">Terpilih '+d.accomplices.length+' dari 2.</span></p><div class="choicegrid">'+
    ACCUSE_SUSPECTS.map(x=>choice('checkbox','accAcc',x[0],x[1],x[2],d.accomplices.includes(x[0]),d.main===x[0])).join('')+'</div></fieldset>'+
   '<fieldset><legend>3. Motif pelaku utama</legend><p class="qhelp">Motif apa yang paling sesuai dengan pelaku utama pilihanmu?</p><div class="choicegrid">'+
    ACCUSE_MOTIVES.map(x=>choice('radio','accMotive',x[0],x[1],'',d.motive===x[0],false)).join('')+'</div></fieldset>'+
   '<fieldset><legend>4. Bukti kunci</legend><p class="qhelp">Pilih tepat <b>3 bukti</b> yang membentuk rantai racun dari persiapan sampai botol korban. <span id="evCount">Terpilih '+d.evidence.length+' dari 3.</span></p><div class="choicegrid">'+
    ACCUSE_EVIDENCE.map(x=>choice('checkbox','accEv',x[0],x[1],'Bukti '+pad(x[0]),d.evidence.includes(x[0]),false)).join('')+'</div></fieldset>'+
   '<div class="accuse-actions"><p class="accuse-status" id="accuseStatus" role="status" aria-live="polite">Draf tuduhan tersimpan otomatis. Tuduhan yang sudah dikirim tidak bisa diubah.</p>'+
   '<button class="btn" type="button" data-accuse-act="home">Simpan draf &amp; kembali</button>'+
   '<button class="btn primary" type="button" id="btnAccuseSubmit">Kirim Tuduhan Akhir</button></div>'+
  '</form>';
}
function openAccuse(){renderAccuse();showView('accuse');}
function readAccuseDraft(){
  const mainEl=document.querySelector('input[name="accMain"]:checked');
  const motiveEl=document.querySelector('input[name="accMotive"]:checked');
  return{
    main:mainEl?Number(mainEl.value):0,
    accomplices:[...document.querySelectorAll('input[name="accAcc"]:checked')].map(x=>Number(x.value)),
    motive:motiveEl?motiveEl.value:'',
    evidence:[...document.querySelectorAll('input[name="accEv"]:checked')].map(x=>Number(x.value))
  };
}
function validateAccuse(d){
  const errs=[];
  if(!d.main)errs.push('pilih pelaku utama');
  if(d.accomplices.length!==2)errs.push('pilih tepat 2 kaki tangan');
  if(d.accomplices.includes(d.main))errs.push('pelaku utama tidak boleh sekaligus menjadi kaki tangan');
  if(!d.motive)errs.push('pilih motif');
  if(d.evidence.length!==3)errs.push('pilih tepat 3 bukti kunci');
  return errs;
}
function submitAccuse(){
  const d=readAccuseDraft(),errs=validateAccuse(d),status=$('accuseStatus'),btn=$('btnAccuseSubmit');
  S.accuseDraft=d;save();
  if(errs.length){accuseArm=false;btn.textContent='Kirim Tuduhan Akhir';status.textContent='Belum lengkap: '+errs.join(', ')+'.';return;}
  if(!accuseArm){
    accuseArm=true;btn.textContent='Yakin, kirim tuduhan sekarang';
    status.textContent='Kamu menuduh '+accuseName(d.main)+' dibantu '+d.accomplices.map(accuseName).join(' dan ')+'. Tuduhan ini tidak bisa diubah setelah dikirim.';
    return;
  }
  const scored=scoreAccusation(d);
  S.accusation={...d,score:scored.score,ending:scored.ending,at:Date.now()};
  updateBestResult();save();renderAll();renderAccuse();window.scrollTo(0,0);
  showToast('Tuduhan Akhir terkirim',scored.ending,'Skor deduksi '+scored.score+' dari 100.');
}
$('accuseBody').addEventListener('change',e=>{
  if(!e.target.matches('input[name^="acc"]'))return;
  let d=readAccuseDraft();
  if(e.target.name==='accMain'){
    d.accomplices=d.accomplices.filter(id=>id!==d.main);
    document.querySelectorAll('input[name="accAcc"]').forEach(x=>{
      x.disabled=Number(x.value)===d.main;
      if(x.disabled)x.checked=false;
    });
  }
  S.accuseDraft=d;save();accuseArm=false;
  const btn=$('btnAccuseSubmit');if(btn)btn.textContent='Kirim Tuduhan Akhir';
  const ac=$('accCount');if(ac)ac.textContent='Terpilih '+d.accomplices.length+' dari 2.';
  const ev=$('evCount');if(ev)ev.textContent='Terpilih '+d.evidence.length+' dari 3.';
  const st=$('accuseStatus');if(st)st.textContent='Draf tuduhan tersimpan otomatis. Tuduhan yang sudah dikirim tidak bisa diubah.';
});
$('accuseBody').addEventListener('click',e=>{
  if(e.target.closest('#btnAccuseSubmit')){submitAccuse();return;}
  const b=e.target.closest('[data-accuse-act]');if(!b)return;
  const k=b.dataset.accuseAct;
  if(k==='home')showView('home');
  else if(k==='news')openNews();
  else if(k==='cert')openCert();
});
$('avBack').addEventListener('click',()=>showView('home'));

function certSummaryText(){
  const a=S.accusation,g=gradeInfo();
  return 'DeadQuery — Kasus Ruang Ganti Karang Biru FC\n'+
   'Detektif: '+detectiveLabel()+'\nPoin quest: '+totalPoints()+' ('+g.g+', '+g.pct+'%)\n'+
   'Quest selesai: '+solvedCount()+'/'+QUESTS.length+' · Bersih: '+cleanCount()+' · Benang merah: '+S.threads.length+'/4\n'+
   (a?'Skor deduksi: '+a.score+'/100 — '+a.ending+'\n':'')+'Sesi 2: '+sessionSolved(2)+'/8 quest selesai\n'+
   'Belajar SQL lewat kasus detektif fiktif.';
}
function openCert(){
  const body=$('certBody'),ready=!!S.accusation;
  ['btnCertCopy','btnCertShare','btnCertDownload'].forEach(id=>{$(id).disabled=!ready;});
  $('certStatus').textContent='';
  if(!ready){
    body.innerHTML='<div class="cert-locked"><div class="cert-lock">🔒</div><h3>Sertifikat Belum Terbuka</h3><p>Sertifikat diberikan setelah Anda menyelesaikan seluruh quest dan mengirim Tuduhan Akhir. Masih ada '+(QUESTS.length-solvedCount())+' quest lagi.</p><div class="cert-progress-head"><b>Quest selesai</b><span>'+solvedCount()+' / '+QUESTS.length+'</span></div><div class="progbar"><i style="width:'+(solvedCount()/QUESTS.length*100)+'%"'+'></i></div>'+[1,2].map(n=>'<div class="cert-session"><span>SESI '+n+'</span><b>'+(n===1?'Kasus Ruang Ganti Karang Biru FC':'Peta yang Hilang di Museum')+'</b><strong>'+sessionSolved(n)+' / 8</strong></div>').join('')+'</div>';
    showView('cert');return;
  }
  const a=S.accusation,g=gradeInfo();
  body.innerHTML='<div class="cert"><div class="seal">DQ</div><p class="label">Sertifikat Hasil Investigasi</p>'+
   '<h3>Dead<span>Query</span></h3><p class="story" style="margin-inline:auto">Kasus Ruang Ganti Karang Biru FC · Sesi 1'+(sessionSolved(2)===8?' + Kasus Peta yang Hilang di Museum · Sesi 2':'')+'</p>'+
   '<p><b>'+esc(detectiveLabel())+'</b></p>'+
   '<div class="cert-grid">'+
    '<div class="scorepart"><small>Poin quest</small><b>'+totalPoints()+'</b><br><span class="note">Nilai '+g.g+' · '+g.pct+'%</span></div>'+
    '<div class="scorepart"><small>Skor deduksi</small><b>'+a.score+' / 100</b><br><span class="note">'+esc(a.ending)+'</span></div>'+
    '<div class="scorepart"><small>Quest bersih</small><b>'+cleanCount()+' / '+QUESTS.length+'</b><br><span class="note">Benar pertama kali tanpa petunjuk</span></div>'+
    '<div class="scorepart"><small>Benang merah</small><b>'+S.threads.length+' / 4</b><br><span class="note">Sesi 2: '+sessionSolved(2)+'/8 quest</span></div>'+
   '</div><p class="note">Diterbitkan '+fmtDate(a.at)+' · Kasus dan tokoh bersifat fiktif untuk pembelajaran SQL.</p></div>';
  showView('cert');
}
async function copyCert(){
  const text=certSummaryText();
  try{
    if(navigator.clipboard&&navigator.clipboard.writeText)await navigator.clipboard.writeText(text);
    else{
      const ta=document.createElement('textarea');ta.value=text;document.body.appendChild(ta);
      ta.select();document.execCommand('copy');ta.remove();
    }
    $('certStatus').textContent='Ringkasan sertifikat berhasil disalin.';
  }catch(e){$('certStatus').textContent='Ringkasan tidak bisa disalin otomatis di browser ini.';}
}
async function shareCert(){
  const text=certSummaryText();
  if(navigator.share){
    try{await navigator.share({title:'Sertifikat DeadQuery',text,url:location.href});$('certStatus').textContent='Sertifikat dibagikan.';return;}
    catch(e){if(e&&e.name==='AbortError')return;}
  }
  await copyCert();
}
function downloadCert(){
  if(!S.accusation)return;
  const a=S.accusation,g=gradeInfo();
  const cv=document.createElement('canvas');cv.width=1200;cv.height=800;
  const c=cv.getContext('2d');
  c.fillStyle='#0a0a0d';c.fillRect(0,0,1200,800);
  const grad=c.createRadialGradient(600,-80,50,600,-80,760);
  grad.addColorStop(0,'rgba(226,59,78,.28)');grad.addColorStop(1,'rgba(226,59,78,0)');
  c.fillStyle=grad;c.fillRect(0,0,1200,800);
  c.strokeStyle='#8f2232';c.lineWidth=5;c.strokeRect(42,42,1116,716);
  c.strokeStyle='#2a2a33';c.lineWidth=2;c.strokeRect(62,62,1076,676);
  c.textAlign='center';c.fillStyle='#9d98a6';c.font='600 25px "IBM Plex Mono", monospace';
  c.fillText('SERTIFIKAT HASIL INVESTIGASI',600,128);
  c.fillStyle='#ece6dc';c.font='700 82px Cinzel, Georgia, serif';
  c.fillText('DEADQUERY',600,218);
  c.fillStyle='#e23b4e';c.font='600 31px "IBM Plex Sans", sans-serif';
  c.fillText('Kasus Ruang Ganti Karang Biru FC · Sesi 1',600,272);
  c.fillStyle='#ece6dc';c.font='600 42px "IBM Plex Sans", sans-serif';
  c.fillText(detectiveLabel(),600,352);
  c.font='400 30px "IBM Plex Sans", sans-serif';c.fillStyle='#cfc9be';
  c.fillText('Poin quest '+totalPoints()+'  ·  Nilai '+g.g+' ('+g.pct+'%)  ·  Quest bersih '+cleanCount()+'/'+QUESTS.length,600,438);
  c.fillText('Benang merah '+S.threads.length+'/4  ·  Sesi 2 '+sessionSolved(2)+'/8 quest',600,492);
  c.fillStyle='#e23b4e';c.font='700 54px "IBM Plex Sans", sans-serif';
  c.fillText('Skor deduksi '+a.score+'/100',600,586);
  c.fillStyle='#ece6dc';c.font='600 32px "IBM Plex Sans", sans-serif';
  c.fillText(a.ending,600,640);
  c.fillStyle='#9d98a6';c.font='400 23px "IBM Plex Sans", sans-serif';
  c.fillText('Diterbitkan '+fmtDate(a.at)+' · Kasus fiktif untuk pembelajaran SQL',600,706);
  const done=blob=>{
    if(!blob){$('certStatus').textContent='Sertifikat PNG tidak bisa dibuat di browser ini.';return;}
    const url=URL.createObjectURL(blob),link=document.createElement('a');
    link.href=url;link.download='deadquery-sertifikat.png';document.body.appendChild(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    $('certStatus').textContent='Sertifikat PNG berhasil diunduh.';
  };
  if(cv.toBlob)cv.toBlob(done,'image/png');
  else $('certStatus').textContent='Sertifikat PNG tidak bisa dibuat di browser ini.';
}
$('btnCertCopy').addEventListener('click',copyCert);
$('btnCertShare').addEventListener('click',shareCert);
$('btnCertDownload').addEventListener('click',downloadCert);

async function replaySession(){
  if(!(await askConfirm('Main ulang dari Sesi 1?','Progres quest kedua sesi, poin, benang merah, bukti peta, dan Tuduhan Akhir akan diulang dari awal. Catatan, achievement yang pernah terbuka, dan hasil terbaik tetap disimpan.','Main ulang')))return;
  const keep={
    enabled:S.enabled,sound:S.sound,test:S.test,scare:S.scare,mode:S.mode,
    warnSeen:S.warnSeen,introSeen:S.introSeen,intro2Seen:S.intro2Seen,notes:S.notes,generalNote:S.generalNote,
    badgesSeen:S.badgesSeen,badgesInit:S.badgesInit,bestResult:S.bestResult,profile:S.profile,autoSync:S.autoSync
  };
  S=Object.assign(defState(),keep);
  keyCache={};shownNodes.clear();shownEdges.clear();lastRun=null;whisperText='';
  $('sql').dataset.q='';$('stamp').classList.remove('show');
  $('result').innerHTML='<div class="empty">Sesi 1 dimulai ulang. Jalankan query untuk melihat hasilnya di sini.</div>';
  $('resultStatus').textContent='Investigasi dimulai ulang dari Sesi 1.';
  save();syncSettings();setMode(S.mode);tick();renderAll();showView('home');
  showToast('Main ulang','Investigasi dimulai ulang dari Sesi 1','Kejar poin dan skor deduksi yang lebih sempurna.');
}

function renderDash(){
  const nx=QUESTS.find(q=>!S.solved[q.id]&&avail(q.id)),all=solvedCount()===QUESTS.length;
  $('contCard').innerHTML='<div class="dhead"><b>Lanjutkan investigasi</b><span class="pillsoft">Sesi '+(nx?sessionOf(nx.id):(all?2:1))+'</span></div>'+
    (nx?'<p class="dline"><b>Quest '+nx.id+(known(nx)?'. '+esc(nx.title):'')+'</b></p><p class="note">'+(known(nx)?esc(nx.concept)+' · ':'Judul terbuka saat quest dibuka · ')+nx.points+' poin</p><button class="btn primary small" type="button" id="btnCont" style="margin-top:10px">'+(known(nx)?'Lanjutkan quest':'Buka quest')+'</button>'
       :(!S.accusation
          ?'<p class="dline"><b>Semua quest Sesi 1 selesai.</b></p><p class="note">Satu babak tersisa: susun Tuduhan Akhirmu sebelum koran penutup terbit dan Sesi 2 terbuka.</p><button class="btn primary small" type="button" id="btnAccuse" style="margin-top:10px">Buat Tuduhan Akhir</button>'
          :'<p class="dline"><b>Kedua kasus ditutup.</b></p><p class="note">Skor deduksi Sesi 1 '+S.accusation.score+'/100 · '+esc(S.accusation.ending)+'.</p><button class="btn primary small" type="button" id="btnNews2" style="margin-top:10px">Baca koran Sesi 2</button>'));
  const chipsFor=qs=>'<div class="quest-chips" aria-label="Pilih quest">'+qs.map(q=>{
    const ok=avail(q.id),done=!!S.solved[q.id];
    return '<button class="quest-chip'+(done?' done':'')+(q.id===S.current?' cur':'')+'" type="button" data-q="'+q.id+'"'+(ok?'':' disabled')+' title="Quest '+q.id+(known(q)?' · '+esc(q.title):'')+'">'+q.id+'</button>';
  }).join('')+'</div>';
  const block=(n,title)=>{
    const done=sessionSolved(n),locked=n===2&&!S.accusation,finished=done===8;
    return '<div class="sess-card'+(locked?' dim':'')+'"><div class="sess"><div><small>SESI '+n+'</small><b>'+title+'</b></div><span class="pillsoft'+(finished?' okp':'')+'">'+(locked?'Terkunci':(finished?'Selesai':'Berjalan'))+'</span></div>'+
     '<div class="progbar"><i style="width:'+(done/8*100)+'%"></i></div><p class="note" style="margin-top:5px">'+done+' / 8 quest'+(locked?' · terbuka setelah Tuduhan Akhir Sesi 1':' · klik nomor untuk masuk quest')+'</p>'+chipsFor(sessionQuests(n))+'</div>';
  };
  $('sessions').innerHTML='<div class="dhead"><b>Sesi investigasi</b></div>'+
    block(1,'Kasus Ruang Ganti Karang Biru FC')+
    block(2,'Kasus Peta yang Hilang di Museum');
  const badgeCats={first:'quest','berkas-baru':'quest',sesi2:'quest',closed:'quest',streak:'kecepatan',night:'survival',clues:'keahlian',threads:'keahlian',notes:'keahlian',deduksi:'spesial',sempurna:'spesial',cte:'spesial'};
  const badgeFilter=window.__badgeFilter||'semua';
  $('badges').innerHTML=badgeStates().filter(b=>badgeFilter==='semua'||badgeCats[b.id]===badgeFilter).map((b,i)=>'<div class="bd'+(b.on?' on':'')+'"><span class="bd-icon">'+(b.on?'🏆':'🔒')+'</span><div><b>'+esc(b.title)+'</b><small>'+esc(b.desc)+'</small><span class="bd-points">+'+((i+1)*5)+' poin</span></div></div>').join('');
  const earned=badgeStates().filter(b=>b.on).length;
  $('achievementAvatar').textContent=initials(detectiveName());
  $('achievementName').textContent=detectiveName();
  $('achievementSub').textContent=rankName()+' · '+totalPoints()+' poin · '+solvedCount()+'/'+QUESTS.length+' quest selesai';
  $('achievementCount').textContent=earned+' / '+badgeStates().length;
  const ap=$('achievementProgress');if(ap)ap.style.width=Math.round(earned/badgeStates().length*100)+'%';
  const at=$('achievementOpenTitle');if(at)at.textContent='✨ Koleksi Prestasi ('+earned+' terbuka)';
  const best=$('achievementBest');
  if(best)best.textContent=S.bestResult?('Hasil terbaik: '+S.bestResult.points+' poin · deduksi '+S.bestResult.accusationScore+'/100 · '+S.bestResult.clean+' quest bersih.'):'Selesaikan quest untuk membuka achievement pertamamu.';
  checkBadgeUnlocks();
}

let dashLeadLoading=false;
async function renderLandingTopLead(){
  const box=$('landingTopLead');if(!box||dashLeadLoading)return;
  let rows=[];
  if(onlineConfigured()){
    dashLeadLoading=true;
    try{
      /* supabaseFetch mengembalikan data JSON yang sudah di-parse, bukan Response. */
      const r=await supabaseFetch('/rest/v1/scores?select=detective_name,points,points_adjustment,accusation_score,quests_solved,clean_quests&limit=100');
      if(Array.isArray(r))rows=r;
    }catch(e){}
    dashLeadLoading=false;
  }
  rows=(rows||[]).map(r=>({name:validUsername(r.detective_name)?r.detective_name:'Detektif',points:(r.points||0)+(r.points_adjustment||0),quests:r.quests_solved||0,composite:leadComposite(r)}))
    .sort((a,b)=>b.composite-a.composite||b.points-a.points).slice(0,5);
  if(!rows.length)rows=[{name:detectiveName(),points:totalPoints(),quests:solvedCount()}];
  box.innerHTML=rows.map((r,i)=>'<div class="dash-rank-row"><span class="dash-rank-no">#'+(i+1)+'</span><div><b>'+esc(r.name)+'</b><small>'+r.quests+' quest selesai</small></div><strong>'+r.points+' poin</strong></div>').join('');
}
function openBestiary(){
  const found=ERROR_BEASTS.filter(b=>S.errorLog&&S.errorLog[b[0]]&&S.errorLog[b[0]].count).length;
  $('bestiaryCount').textContent='Ditemui '+found+' dari '+ERROR_BEASTS.length+' sosok.';
  $('bestiaryBody').innerHTML=ERROR_BEASTS.map(b=>{
    const e=S.errorLog&&S.errorLog[b[0]];
    if(!e||!e.count)return '<article class="beast locked unknown"><div class="beast-icon">👻</div><h3>???</h3><p>Belum pernah ditemui.</p></article>';
    const mem=(e.memories||[]).map(m=>'<div class="beast-memory"><b>Sesi '+sessionOf(m.quest)+' · Quest '+m.quest+'</b><code>'+esc(m.sql)+'</code></div>').join('');
    return '<article class="beast"><div class="beast-head"><h3>'+esc(b[1])+'</h3><span class="beast-stamp">KAMU?</span></div><p>'+esc(b[2])+'</p>'+
      '<dl class="beast-stats"><div><dt>Ditemui</dt><dd>'+e.count+' kali</dd></div><div><dt>Pertama terlihat</dt><dd>'+fmtDate(e.first)+'</dd></div><div><dt>Terakhir terlihat</dt><dd>'+fmtDate(e.last)+'</dd></div></dl>'+
      '<p class="label">Ingatan</p>'+mem+'</article>';
  }).join('');
  showView('bestiary');
}
function openClue(room){
  clueRoom=room;
  $('clueTitle').textContent=RDEF[room].name;
  $('clueText').textContent=CLUE[room];
  openModal('mClue');
}
function doneTab(w){
  $('doneRes').hidden=w!=='res';$('doneNotePane').hidden=w!=='note';
  $('dtRes').setAttribute('aria-selected',w==='res');$('dtNote').setAttribute('aria-selected',w==='note');
}
const QUEST_HEADLINES={
 1:'Dua Korban Ditemukan di Stadion Karang Biru',
 2:'Empat Orang Dalam Masuk Daftar Penyelidikan',
 3:'Kamera Ruang Ganti Ternyata Mati',
 4:'Residu Putih Ditemukan di Botol Minum',
 5:'Tiga Nama Terhubung ke Barang Bukti',
 6:'Bukti Menumpuk di Ruang Ganti Utama',
 7:'Jejak Sepatu Terberat Jadi Petunjuk Baru',
 8:'Dua Nama Tersisa di Titik Buta Kamera',
 9:'Koleksi Museum Terbagi Lima Kategori',
 10:'Dua Kris, Satu Kilau yang Menyesatkan',
 11:'Dua Pinjaman Museum Belum Kembali',
 12:'Ruang Arsip Paling Sering Menolak Akses',
 13:'Daftar Lengkap Koleksi Akhirnya Terungkap',
 14:'Tiga Artefak Masuk Kelas Sangat Berharga',
 15:'Dua Pengunjung Berkeliaran Setelah Museum Tutup',
 16:'Nama di Balik Peta yang Hilang Terungkap'
};
function openDone(qid,info){
  const q=QUESTS[qid-1],all=sessionSolved(sessionOf(qid))===8;
  doneQ=qid;
  $('donePaperSub').textContent='EDISI QUEST '+qid+' · SESI '+sessionOf(qid)+' · '+(sessionOf(qid)===1?'KASUS RUANG GANTI KARANG BIRU FC':'KASUS PETA YANG HILANG DI MUSEUM');
  $('doneHeadline').textContent=QUEST_HEADLINES[qid]||q.title;
  $('doneByline').textContent='Oleh '+detectiveLabel()+' · '+fmtDate(Date.now())+' · Materi '+q.concept;
  $('doneHead').textContent='Berkas Kasus › Quest '+qid;
  $('donePill').textContent=info.clean?'Sempurna':'Selesai';
  $('donePts').textContent='+'+info.pts+' poin';
  $('doneTitle').textContent=info.clean?'Quest selesai sempurna':'Quest selesai';
  $('doneMsg').textContent=(info.clean?'SEMPURNA! ':'')+'Quest "'+q.title+'" selesai!'+(all?' Semua quest sesi ini sudah selesai.':'');
  $('doneReveal').innerHTML='<b>BUKTI KRITIS:</b> '+esc(REVEAL[qid]);
  $('doneRecap').innerHTML=recapForConcept(q.concept);
  $('doneQuery').textContent=lastRun?lastRun.sql:'';
  $('doneTable').innerHTML=lastRun?'<div class="resmeta"><span>'+lastRun.r.rows.length+' baris dikembalikan</span><span>'+lastRun.r.ms.toFixed(0)+' ms</span></div>'+table(lastRun.r):'';
  $('doneNote').value=S.notes[qid]||'';
  doneTab('res');
  openModal('mDone');
}
function closeDone(saveNote){
  const qid=doneQ;
  if(saveNote){const t=$('doneNote').value.trim();if(t)S.notes[qid]=t;else delete S.notes[qid];save();}
  closeModals();
  if(qid===8){if(!S.accusation)openAccuse();else selectQuest(9);}
  else if(qid<QUESTS.length)selectQuest(qid+1);
  else openNews2();
}
function openNews(){
  S.newsSeen=true;save();
  const list=sessionQuests(1).map(q=>'<li>Quest '+q.id+' · '+esc(q.title)+(S.solved[q.id]?'':' (belum selesai)')+'</li>').join('');
  $('newsBody').innerHTML='<h2 class="np-title">LEMBAR SUBUH · EDISI KHUSUS</h2><p class="np-sub">SESI 1 · LAPORAN PENUTUP PENYELIDIKAN</p>'+
   '<h3 class="np-head">Kasus Ruang Ganti Ditutup: Dua Orang Dalam, Satu Orang Luar, Satu Rantai Racun</h3><hr class="np-rule">'+
   '<div class="np-cols"><p>Penyidik menutup kasus keracunan di Ruang Ganti Utama setelah menelusuri data stadion lewat delapan langkah. Kamera di tempat kejadian ternyata mati, sehingga pelaku bergantung pada titik buta itu.</p>'+
   '<p>Rantai racun melibatkan dua orang dalam dan satu orang luar. Lukas Handoko, koki katering dari luar klub, menyiapkan serbuk putih di dapur katering. Tomi Ardiansyah memasukkannya ke botol minum klub dan memegang kunci lemari nomor 12. Rendra Wibisono menyerahkan jadwal minum sang pelatih.</p>'+
   '<p>Gilang Mahendra selamat karena hanya menyesap sedikit dari botol yang sama. Jejak sepatu berlumpur milik Hendra Basuki terbukti hanya melintas di lorong servis.</p></div>'+
   '<hr class="np-rule"><p class="label">BUKTI</p><ul class="np-list">'+list+'</ul>'+
   '<p class="np-note">Catatan redaksi: seluruh nama dan peristiwa dalam kasus ini fiktif dan dibuat untuk latihan SQL.</p>';
  openModal('mNews');
}
function openNews2(){
  const list=sessionQuests(2).map(q=>'<li>Quest '+q.id+' · '+esc(q.title)+(S.solved[q.id]?'':' (belum selesai)')+'</li>').join('');
  $('newsBody').innerHTML='<h2 class="np-title">LEMBAR SUBUH · EDISI KHUSUS</h2><p class="np-sub">SESI 2 · LAPORAN PENUTUP PENYELIDIKAN</p>'+
   '<h3 class="np-head">Peta Pelabuhan Kuno Ditemukan: Peneliti Tamu Berkeliaran Setelah Museum Tutup</h3><hr class="np-rule">'+
   '<div class="np-cols"><p>Penyidik menutup kasus hilangnya Peta Pelabuhan Kuno dari Museum Sejarah Karang Biru setelah menelusuri catatan akses dan buku pinjaman museum.</p>'+
   '<p>Dimas Prawira, peneliti tamu, tercatat masuk Ruang Arsip tiga kali setelah museum tutup pada pukul 22.00. Ia juga peminjam resmi Peta Pelabuhan Kuno yang belum mengembalikannya, sehingga peta itu tidak pernah benar-benar kembali ke ruang pamer.</p>'+
   '<p>Guci Dinasti Pesisir yang dipinjam Citra Nadia dan jejak kris latihan tari terbukti hanya pengalih perhatian. Museum kini memperketat akses Ruang Arsip dan audit pinjaman artefak bernilai tinggi.</p></div>'+
   '<hr class="np-rule"><p class="label">BUKTI</p><ul class="np-list">'+list+'</ul>'+
   '<p class="np-note">Catatan redaksi: seluruh nama dan peristiwa dalam kasus ini fiktif dan dibuat untuk latihan SQL.</p>';
  openModal('mNews');
}
function openNav(){
  if(locked())return;
  $('navGrid').innerHTML=QUESTS.map(q=>{const ok=avail(q.id),d=!!S.solved[q.id];
    return '<button class="btn" type="button" data-nav="'+q.id+'"'+(ok?'':' disabled')+'><b class="qno">'+q.id+'</b><span>'+esc(RDEF[q.id].name)+'</span><small>'+(d?'selesai':(ok?'terbuka':'terkunci'))+'</small></button>';}).join('');
  openModal('mNav');
}
function openBoard(){openLead();}
function openNotes(){
  const cl=Object.keys(S.clues).map(k=>'<div class="nline"><b>'+esc(RDEF[k].name)+'</b>'+esc(CLUE[k])+'</div>').join('');
  const questFields=QUESTS.filter(q=>known(q)||S.solved[q.id]).map(q=>
    '<div class="note-field"><label for="noteQ'+q.id+'">Quest '+q.id+' · '+esc(q.title)+'</label>'+
    '<textarea id="noteQ'+q.id+'" data-note-q="'+q.id+'" maxlength="600" placeholder="Tulis deduksi, nama yang mencurigakan, atau query yang ingin kamu ingat...">'+esc(S.notes[q.id]||'')+'</textarea></div>'
  ).join('');
  $('notesBody').innerHTML=
    '<p class="label">Bukti tercatat</p>'+(cl||'<p class="note">Belum ada bukti. Periksa benda berpendar di ruangan dengan tombol E.</p>')+
    '<p class="label" style="margin-top:18px">Catatan penyidik</p>'+
    '<p class="note" style="margin-bottom:12px">Catatan tersimpan otomatis di perangkat ini dan bisa diubah kapan saja.</p>'+
    '<div class="notes-editor">'+
     '<div class="note-field"><label for="generalNote">Catatan umum kasus</label>'+
     '<textarea id="generalNote" maxlength="2000" placeholder="Teori besarmu tentang kasus ini...">'+esc(S.generalNote||'')+'</textarea></div>'+
     (questFields||'<p class="note">Buka quest pertamamu untuk mulai menulis catatan per quest.</p>')+
    '</div><p class="note" id="notesStatus" role="status" aria-live="polite" style="margin-top:10px"></p>';
  openModal('mNotes');
}
$('notesBody').addEventListener('input',e=>{
  const t=e.target;
  if(t.id==='generalNote'){S.generalNote=t.value.slice(0,2000);}
  else if(t.dataset&&t.dataset.noteQ){
    const qid=t.dataset.noteQ,v=t.value.slice(0,600);
    if(v.trim())S.notes[qid]=v;else delete S.notes[qid];
  }else return;
  save();
  const st=$('notesStatus');if(st)st.textContent='Catatan tersimpan otomatis.';
  checkBadgeUnlocks();
  renderDash();
});
$('briefGo').addEventListener('click',closeModals);
document.addEventListener('click',e=>{if(e.target.id==='btnBrief')openBrief(S.current);});
$('introGo').addEventListener('click',()=>{S.introSeen=true;save();closeModals();});
$('intro2Go').addEventListener('click',()=>{S.intro2Seen=true;save();closeModals();});
$('dtRes').addEventListener('click',()=>doneTab('res'));
$('dtNote').addEventListener('click',()=>doneTab('note'));
$('doneSkip').addEventListener('click',()=>closeDone(false));
$('doneSave').addEventListener('click',()=>closeDone(true));
$('navGrid').addEventListener('click',e=>{const b=e.target.closest('[data-nav]');if(!b||b.disabled)return;setMode('map');closeModals();if(MAPAPI.goto)MAPAPI.goto(+b.dataset.nav);});
$('clueEditor').addEventListener('click',()=>{closeModals();openQuest(clueRoom);});
$('paneDash').addEventListener('click',e=>{
  if(e.target.closest('#btnAccuse')){openAccuse();return;}
  if(e.target.closest('#btnNews2')){openNews2();return;}
  if(e.target.closest('#btnNews')){if(S.accusation)openNews();else openAccuse();return;}
  if(e.target.closest('#btnCont')){const nx=QUESTS.find(q=>!S.solved[q.id]&&avail(q.id));if(nx)openQuest(nx.id);return;}
  const a=e.target.closest('[data-act]');
  if(a){
    const k=a.dataset.act;
    if(k==='board'){showView('board');}
    else if(k==='pinned'){showView('board');$('pinnedSec').scrollIntoView({behavior:'auto',block:'start'});}
    else if(k==='news2'){
      if(sessionSolved(2)===8)openNews2();
      else{$('newsLockText').textContent='Koran Sesi 2 baru terbit setelah kamu menyelesaikan quest 16.';openModal('mNewsLock');}
    }
    else if(k==='lead')openLead();
    else if(k==='online')openOnline();
    else if(k==='install')installApp();
    else if(k==='sandbox')openSandbox();
    else if(k==='glossary')openGlossary();
    else if(k==='accuse')openAccuse();
    else if(k==='cert')openCert();
    else if(k==='achievement'){renderDash();showView('achievement');}
    else if(k==='bestiary')openBestiary();
    else if(k==='replay')replaySession();
    else if(k==='news'){
      if(S.accusation)openNews();
      else if(sessionSolved(1)===8)openAccuse();
      else{$('newsLockText').textContent='Laporan penutup baru terbit setelah kamu menyelesaikan quest 8 dan mengirim Tuduhan Akhir.';openModal('mNewsLock');}
    }
    else if(k==='intro')openModal('mIntro');
    return;
  }
  const q=e.target.closest('[data-q]');
  if(q&&!q.disabled)openQuest(+q.dataset.q);
});


/* mata merah di halaman depan */
(function(){
  const wrap=$('eyeWrap'),eyes=[...wrap.querySelectorAll('.eyes')];
  function place(e){
    const i=eyes.indexOf(e);
    if(i<3){
      const sy=window.scrollY,w=document.documentElement.clientWidth,h=window.innerHeight;
      const q=document.querySelector('.lbig .q').getBoundingClientRect(),f=document.querySelector('.lfile .box').getBoundingClientRect();
      const [x,y]=[[q.right+36,q.top+sy+q.height/2],[f.left-60,f.bottom+sy+20],[w-70,h-34]][i];
      e.style.left=Math.max(10,Math.min(x,w-54))+'px';e.style.top=Math.max(10,Math.min(y,h-24))+'px';
      e.style.animationDelay='-'+(Math.random()*5.5)+'s';return true;
    }
    const W=document.documentElement.clientWidth,H=window.innerHeight;
    const others=eyes.filter(o=>o!==e&&o.classList.contains('on')).map(o=>[parseFloat(o.style.left),parseFloat(o.style.top)]);
    const blocks=[...document.querySelectorAll('#wall .wtext span,.lbrand,.lnav .homectl,.lhero h2,.lhero p,.lcta,.lfile h3,.lfile pre,.lfile .bh,.lsec h2,.lsec p,.lstep h3,.lstep,.dash-ranking,.lnote,.lfile,.sitefoot')].map(n=>n.getBoundingClientRect());
    let best=null,score=-1;
    for(let k=0;k<200;k++){
      const x=14+Math.random()*(W-70),y=16+Math.random()*(H-44);
      if(blocks.some(r=>x+44>r.left-20&&x<r.right+20&&y+10>r.top-14&&y<r.bottom+14))continue;
      const d=Math.min(9999,...others.map(o=>Math.hypot(o[0]-x,o[1]-y)));
      if(d>score){score=d;best=[x,y];}
    }
    if(!best||score<150)return false;
    e.style.left=best[0]+'px';e.style.top=best[1]+'px';
    e.style.animationDelay='-'+(Math.random()*5.5)+'s';
  }
  const pool=eyes,L=$('vLand');
  const shown=()=>pool.filter(e=>e.classList.contains('on')).length;
  function show(e){
    if(place(e)===false)return;
    e.classList.add('on');
    setTimeout(()=>e.classList.remove('on'),5500+Math.random()*4000);
  }
  function tick(){
    if(!L.hidden&&shown()<2){
      const idle=pool.filter(e=>!e.classList.contains('on')&&!e._cool);
      if(idle.length)show(idle[Math.floor(Math.random()*idle.length)]);
    }
    setTimeout(tick,2500+Math.random()*2500);
  }
  setTimeout(tick,900);
  L.addEventListener('pointermove',ev=>{
    if(L.hidden||ev.pointerType==='touch')return;
    pool.forEach(e=>{
      if(!e.classList.contains('on'))return;
      const r=e.getBoundingClientRect(),dx=ev.clientX-(r.left+r.width/2),dy=ev.clientY-(r.top+r.height/2);
      if(dx*dx+dy*dy<120*120){e.classList.remove('on');e._cool=true;setTimeout(()=>{e._cool=false;},4000);}
    });
  });
})();

(function(){
  const L=$('vLand'),w=$('wall');
  const T=[...w.querySelectorAll('.wtext span')];
  function stage(){
    if(L.hidden)return;
    const y=window.scrollY,end=y+window.innerHeight>=document.documentElement.scrollHeight-40;
    const n=y<80?0:(end?2:1);
    T.forEach((t,i)=>t.classList.toggle('on',i===n));
    const b=document.querySelector('.lfile .box').getBoundingClientRect();
    T[0].style.left=T[1].style.left=(b.left+b.width/2)+'px';
    T[1].style.top=(b.bottom+16)+'px';
    const rank=document.querySelector('.dash-ranking'),last=rank?rank.getBoundingClientRect().bottom:document.documentElement.scrollHeight,foot=document.querySelector('.sitefoot').getBoundingClientRect().top;
    T[2].style.top=(last+foot)/2+'px';
  }
  stage();window.addEventListener('scroll',stage,{passive:true});window.addEventListener('resize',stage);L.addEventListener('pointerenter',stage);
  L.addEventListener('pointermove',ev=>{
    if(L.hidden||ev.pointerType==='touch')return;
    const r=w.getBoundingClientRect();
    w.style.setProperty('--mx',(ev.clientX-r.left)+'px');w.style.setProperty('--my',(ev.clientY-r.top)+'px');
  });
  L.addEventListener('pointerleave',()=>{w.style.setProperty('--mx','-999px');w.style.setProperty('--my','-999px');});
})();
function enterGame(){
  /* Pemain wajib login dulu: belum masuk -> langsung ke login. */
  if(typeof onlineConfigured==='function'&&onlineConfigured()&&!onlineUser()){showView('login');return;}
  if(typeof onlineUser==='function'&&onlineUser()&&!validUsername(S.profile.name)){
    ensureUsername().then(ok=>{if(ok)enterGame();});
    return;
  }
  if(!S.warnSeen){openModal('mWarn');return;}
  showView('home');
}
$('lStart').addEventListener('click',enterGame);
$('lMasuk').addEventListener('click',()=>{if(typeof onlineUser==='function'&&onlineUser())enterGame();else showView('login');});
$('btnWarnGo').addEventListener('click',()=>{S.warnSeen=true;save();closeModals();showView('home');});
$('lMap').addEventListener('click',openLead);
$('lPeta').addEventListener('click',openLead);
$('qvBack').addEventListener('click',()=>showView('home'));
$('bvBack').addEventListener('click',()=>showView('home'));

/* ---------- Modal, mode, schema ---------- */
const MODALS=['mSchema','mSet','mBrief','mIntro','mDone','mNews','mNewsLock','mNav','mNotes','mClue','mWarn','mGlossary','mHistory','mOnline','mIntro2','mConfirm','mUsername'];
let lastFocused=null;
const FOCUSABLE='button:not([disabled]),input:not([disabled]),textarea:not([disabled]),a[href],[tabindex]:not([tabindex="-1"])';
function focusablesIn(el){return [...el.querySelectorAll(FOCUSABLE)].filter(n=>n.getClientRects().length>0);}
function openModal(id){
  const modal=$(id);
  if(!modal.contains(document.activeElement))lastFocused=document.activeElement;
  modal.hidden=false;
  const box=modal.querySelector('.box')||modal;
  box.tabIndex=-1;
  box.focus({preventScroll:true});
}
function closeModals(){
  const wasOpen=MODALS.some(i=>!$(i).hidden);
  MODALS.forEach(i=>$(i).hidden=true);
  if(!wasOpen)return;
  if(lastFocused&&document.contains(lastFocused)&&!lastFocused.closest('[hidden]'))lastFocused.focus({preventScroll:true});
  else{
    const fallback=document.querySelector('main:not([hidden]) button:not([disabled])');
    if(fallback)fallback.focus({preventScroll:true});
  }
  lastFocused=null;
}
document.addEventListener('keydown',e=>{
  if(e.key!=='Tab')return;
  const open=[...MODALS].reverse().map(id=>$(id)).find(m=>!m.hidden)||(!$('lock').hidden?$('lock'):null);
  if(!open)return;
  const items=focusablesIn(open);
  if(!items.length){e.preventDefault();return;}
  const first=items[0],last=items[items.length-1];
  if(e.shiftKey&&(document.activeElement===first||!open.contains(document.activeElement))){e.preventDefault();last.focus();}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
});
const SCHEMA={
 victims:[['id','integer','Primary key','pk'],['name','varchar','Nama korban'],['role','varchar','Jabatan di klub'],['age','integer','Usia korban'],['status','varchar','Kondisi: Meninggal atau Selamat'],['found_location_id','integer','Lokasi korban ditemukan','fk locations.id'],['found_at','varchar','Waktu korban ditemukan']],
 suspects:[['id','integer','Primary key','pk'],['name','varchar','Nama tersangka'],['role','varchar','Jabatan atau pekerjaan'],['is_insider','boolean','1 jika orang dalam klub'],['alibi_verified','boolean','1 jika alibi sudah terverifikasi'],['last_seen_location_id','integer','Lokasi terakhir terlihat','fk locations.id'],['motive','varchar','Dugaan motif']],
 locations:[['id','integer','Primary key','pk'],['name','varchar','Nama lokasi'],['area','varchar','Area di stadion'],['cctv_available','boolean','1 jika CCTV aktif'],['is_crime_scene','boolean','1 jika tempat kejadian perkara']],
 evidence:[['id','integer','Primary key','pk'],['item','varchar','Nama barang bukti'],['location_id','integer','Lokasi bukti ditemukan','fk locations.id'],['linked_to_suspect_id','integer','Tersangka terkait, boleh NULL','fk suspects.id'],['critical_clue','varchar','Petunjuk kritis, boleh NULL'],['weight_gram','integer','Berat barang dalam gram']],
 artifacts:[['id','integer','Primary key','pk'],['name','varchar','Nama artefak'],['category','varchar','Kategori koleksi'],['rarity','varchar','Tingkat kelangkaan'],['display_room','varchar','Ruang pamer'],['insured_value','integer','Nilai asuransi']],
 visitors:[['id','integer','Primary key','pk'],['name','varchar','Nama pengunjung'],['member_type','varchar','Jenis keanggotaan'],['visit_date','varchar','Tanggal kunjungan']],
 access_logs:[['id','integer','Primary key','pk'],['visitor_id','integer','Pengunjung yang mengakses','fk visitors.id'],['room','varchar','Ruangan yang diakses'],['accessed_at','varchar','Waktu akses'],['granted','boolean','1 jika akses diterima']],
 loans:[['id','integer','Primary key','pk'],['artifact_id','integer','Artefak yang dipinjam','fk artifacts.id'],['borrower','varchar','Nama peminjam'],['loan_date','varchar','Tanggal pinjam'],['return_date','varchar','Tanggal kembali, boleh NULL'],['status','varchar','Dipinjam atau Dikembalikan']]
};
function renderSchema(){
  $('schemaBody').innerHTML=Object.keys(SCHEMA).map(t=>'<div class="tbl"><h3>'+t+'</h3><ul>'+SCHEMA[t].map(c=>
    '<li><span class="cn">'+c[0]+'</span> <span class="ct">('+c[1]+')</span>'+(c[3]==='pk'?'<span class="bk">PK</span>':(c[3]?'<span class="bk">FK</span>':''))+' <span class="cd">— '+esc(c[2])+'</span></li>').join('')+'</ul></div>').join('');
  $('schemaRels').innerHTML='<span>victims.found_location_id → locations.id</span><span>suspects.last_seen_location_id → locations.id</span><span>evidence.location_id → locations.id</span><span>evidence.linked_to_suspect_id → suspects.id</span><span>access_logs.visitor_id → visitors.id</span><span>loans.artifact_id → artifacts.id</span><span>Kolom boolean disimpan sebagai angka 1 (ya) atau 0 (tidak).</span>';
}
function syncSettings(){$('optEnabled').checked=S.enabled;$('optSound').checked=S.sound;$('optTest').checked=S.test;$('optScare').checked=S.scare;}
function renderSettingsAccess(){
  const b=$('btnSet');if(b)b.hidden=!IS_ADMIN;
  if(!IS_ADMIN){S.test=false;const m=$('mSet');if(m&&!m.hidden)closeModals();}
  syncSettings();renderLock();
}
function applyGlobalSettings(){
  S.enabled=!!GLOBAL_SETTINGS.enabled;S.sound=!!GLOBAL_SETTINGS.sound;S.scare=!!GLOBAL_SETTINGS.scare;
  if(!IS_ADMIN)S.test=false;
  if(!S.enabled){S.meter=0;S.lockUntil=0;whisperText='';}
  save();syncSettings();renderKillerTheme();tick();renderAll();
}
function adminSettingsMsg(t){const el=$('adminSettingsStatus');if(el)el.textContent=t;}
function setMode(m){
  S.mode=m;save();
  $('paneMap').hidden=m!=='map';$('paneDash').hidden=m!=='dash';
  $('tabMap').setAttribute('aria-selected',m==='map');$('tabDash').setAttribute('aria-selected',m==='dash');
}

/* ---------- Ekspor / impor progres ---------- */
function transferMsg(t){$('transferStatus').textContent=t;}
function exportProgress(){
  const payload={app:'DeadQuery',version:1,exportedAt:new Date().toISOString(),state:S};
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);
  const w=wita(Date.now());
  const a=document.createElement('a');
  a.href=url;a.download='deadquery-progres-'+w.y+'-'+pad(w.m+1)+'-'+pad(w.d)+'.json';
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  transferMsg('Progres berhasil diekspor.');
}
async function importProgress(file){
  if(!file)return;
  try{
    const text=await file.text();
    const payload=JSON.parse(text);
    if(!isObj(payload)||payload.app!=='DeadQuery'||payload.version!==1||!isObj(payload.state)){
      throw new Error('File ini bukan file progres DeadQuery versi 1.');
    }
    const next=sanitizeState(payload.state);
    const count=Object.keys(next.solved).length;
    const pts=Object.values(next.solved).reduce((a,b)=>a+b.pts,0);
    if(!(await askConfirm('Impor progres?','File berisi '+count+' quest selesai dan '+pts+' poin. Progres saat ini akan ditimpa.','Impor'))){
      transferMsg('Impor dibatalkan.');return;
    }
    S=next;S.enabled=GLOBAL_SETTINGS.enabled;S.sound=GLOBAL_SETTINGS.sound;S.scare=GLOBAL_SETTINGS.scare;if(!IS_ADMIN)S.test=false;
    if(!avail(S.current))S.current=(QUESTS.find(q=>!S.solved[q.id]&&avail(q.id))||QUESTS[0]).id;
    keyCache={};shownNodes.clear();shownEdges.clear();lastRun=null;whisperText='';
    $('sql').dataset.q='';$('stamp').classList.remove('show');
    $('result').innerHTML='<div class="empty">Progres berhasil diimpor. Jalankan query untuk melihat hasilnya di sini.</div>';
    $('resultStatus').textContent='Progres berhasil diimpor.';
    save();syncSettings();setMode(S.mode);tick();renderAll();
    transferMsg('Progres berhasil diimpor: '+count+' quest selesai, '+pts+' poin.');
  }catch(e){
    transferMsg('Impor gagal: '+(e&&e.message?e.message:'file tidak bisa dibaca.'));
  }
}

/* ---------- Event ---------- */
$('btnRun').addEventListener('click',()=>{if(!db){if(sqlState==='failed')loadSqlEngine();return;}run();});
$('btnClear').addEventListener('click',()=>{const t=$('sql');t.value=DEFQ;S.drafts[S.current]=DEFQ;save();syncSqlEditor(t);t.focus();});
$('btnHistory').addEventListener('click',openHistory);
$('btnQuestNotes').addEventListener('click',openNotes);
$('sql').addEventListener('input',e=>{S.drafts[S.current]=e.target.value;save();});
$('sql').addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();run();}});
$('qpanel').addEventListener('click',e=>{
  if(e.target.closest('#btnHint')){openHint();return;}
  if(e.target.closest('[data-sandbox]')){openSandbox();return;}
  const o=e.target.closest('[data-open]');
  if(o){
    if(o.dataset.open==='mSchema')renderSchema();
    if(o.dataset.open==='mGlossary'){openGlossary();return;}
    openModal(o.dataset.open);
  }
});
$('result').addEventListener('click',e=>{if(e.target.id==='btnNext'){selectQuest(Math.min(QUESTS.length,S.current+1));$('result').innerHTML='<div class="empty">Quest baru terbuka. Baca ceritanya, lalu tulis query.</div>';$('stamp').classList.remove('show');window.scrollTo({top:0,behavior:calm?'auto':'smooth'});}});
$('btnNav').addEventListener('click',openNav);
$('btnNotes').addEventListener('click',openNotes);
$('rolePill').addEventListener('click',openOnline);
$('btnSoundTest').addEventListener('click',()=>{unlockAudio();bell('alert');showToast('Suara','Lonceng DeadQuery berbunyi','Suara ini juga berbunyi saat jawaban benar, salah, petunjuk dibuka, dan notifikasi penting muncul.');});
$('btnSet').addEventListener('click',()=>{if(!IS_ADMIN)return;syncSettings();openModal('mSet');});
$('tabMap').addEventListener('click',()=>setMode('map'));
$('tabDash').addEventListener('click',()=>setMode('dash'));
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',closeModals));
MODALS.forEach(id=>$(id).addEventListener('click',e=>{if(e.target.id!==id||id==='mUsername')return;if(id==='mDone')closeDone(false);else closeModals();}));
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||!$('mUsername').hidden)return;if(!$('mDone').hidden)closeDone(false);else closeModals();});
$('optEnabled').addEventListener('change',e=>{if(!IS_ADMIN){syncSettings();return;}GLOBAL_SETTINGS.enabled=e.target.checked;applyGlobalSettings();saveGlobalSettings();});
$('optSound').addEventListener('change',e=>{if(!IS_ADMIN){syncSettings();return;}GLOBAL_SETTINGS.sound=e.target.checked;applyGlobalSettings();saveGlobalSettings();if(S.sound)thump();});
$('optTest').addEventListener('change',e=>{if(!IS_ADMIN){S.test=false;syncSettings();return;}S.test=e.target.checked;if(!S.test&&!inWindow(Date.now())){S.meter=0;S.lockUntil=0;whisperText='';}save();tick();renderAll();if(S.test&&S.enabled)whisper('Mode uji coba menyala. Aku terbangun lebih awal.');});
$('optScare').addEventListener('change',e=>{if(!IS_ADMIN){syncSettings();return;}GLOBAL_SETTINGS.scare=e.target.checked;applyGlobalSettings();saveGlobalSettings();});
$('btnScareTest').addEventListener('click',()=>{if(!IS_ADMIN)return;closeModals();jumpscare(true);});
$('btnExport').addEventListener('click',()=>{if(IS_ADMIN)exportProgress();});
$('btnImport').addEventListener('click',()=>{if(IS_ADMIN)$('importFile').click();});
$('importFile').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(IS_ADMIN)importProgress(f);});
$('btnResetK').addEventListener('click',()=>{if(!IS_ADMIN)return;S.meter=0;S.lockUntil=0;whisperText='';save();tick();renderAll();});
let wipeArm=0;
$('btnWipe').addEventListener('click',e=>{
  if(!IS_ADMIN)return;
  const b=e.target;
  if(!wipeArm){wipeArm=1;b.textContent='Yakin? Klik lagi';setTimeout(()=>{wipeArm=0;b.textContent='Hapus progres';},3500);return;}
  const k={enabled:GLOBAL_SETTINGS.enabled,sound:GLOBAL_SETTINGS.sound,test:IS_ADMIN?S.test:false,scare:GLOBAL_SETTINGS.scare,mode:S.mode,warnSeen:S.warnSeen,profile:S.profile,autoSync:S.autoSync};S=Object.assign(defState(),k);save();keyCache={};shownNodes.clear();shownEdges.clear();wipeArm=0;b.textContent='Hapus progres';
  $('sql').value='';$('sql').dataset.q='';whisperText='';$('result').innerHTML='<div class="empty">Progres dihapus. Mulai lagi dari quest 1.</div>';renderAll();
});
$('scare').addEventListener('click',endScare);
$('lockOff').addEventListener('click',()=>{if(!IS_ADMIN)return;GLOBAL_SETTINGS.enabled=false;S.enabled=false;saveGlobalSettings();S.meter=0;S.lockUntil=0;whisperText='';save();tick();renderAll();});
$('lockReset').addEventListener('click',()=>{if(!IS_ADMIN||!S.test)return;S.meter=0;S.lockUntil=0;whisperText='';save();tick();renderAll();});

/* ---------- Paket Online/PWA: profil, Supabase, leaderboard, instalasi ---------- */
const ONLINE_CONFIG_KEY='deadquery-online-config';
const ONLINE_SESSION_KEY='deadquery-online-session';
function loadJson(key,fallback){
  try{const v=JSON.parse(localStorage.getItem(key));return v&&typeof v==='object'?v:fallback;}
  catch(e){return fallback;}
}
function defaultOnlineConfig(){
  const c=window.DEADQUERY_SUPABASE||{};
  return{url:String(c.url||'').trim().replace(/\/+$/,''),key:String(c.publishableKey||c.anonKey||c.key||'').trim()};
}
let onlineConfig=loadJson(ONLINE_CONFIG_KEY,null)||defaultOnlineConfig();
let onlineSession=loadJson(ONLINE_SESSION_KEY,null);
let installPrompt=null,syncTimer=null,syncing=false;
const onlineConfigured=()=>!!(onlineConfig.url&&onlineConfig.key);
const onlineUser=()=>onlineSession&&onlineSession.user?onlineSession.user:null;
function setOnlineStatus(msg){['onlineStatus','loginStatus'].forEach(id=>{const el=$(id);if(el)el.textContent=msg;});}
function setSyncStatus(msg){const el=$('syncStatus');if(el)el.textContent=msg;}
function renderProfileLine(){
  const el=$('profileLine');if(!el)return;
  const badge=(S.profile&&S.profile.badge)||'Q';
  el.textContent=badge+' · '+detectiveLabel()+' · '+
    (onlineUser()?('Online sebagai '+(onlineUser().email||'pengguna terdaftar')):
      onlineConfigured()?'Server online terkonfigurasi, belum masuk':'Mode lokal · profil & online belum diaktifkan');
}
function renderOnline(){
  $('profileName').value=S.profile.name||'';
  const navOut=$('btnNavSignOut');if(navOut)navOut.hidden=!onlineUser();
  
  const earned=badgeStates().filter(b=>b.on);
  $('profileStats').innerHTML=
    '<div><small>Poin</small><b>'+totalPoints()+'</b></div>'+
    '<div><small>Quest</small><b>'+solvedCount()+'/'+QUESTS.length+'</b></div>'+
    '<div><small>Pangkat</small><b>'+esc(rankName())+'</b></div>';
  $('profileAchievements').innerHTML=earned.length
    ?earned.slice(0,6).map(b=>'<span>🏆 '+esc(b.title)+'</span>').join('')
    :'<span class="locked">Belum ada achievement terbuka</span>';
  setOnlineStatus(onlineUser()?'Username ini tampil di leaderboard.':'Login untuk memakai profil.');
  renderProfileLine();
  renderLandingAuth();
}
function openOnline(){if(!$('mOnline').hidden){closeModals();return;}renderOnline();openModal('mOnline');refreshWeeklyKiller();}
async function saveProfile(){
  const name=$('profileName').value.trim();
  if(onlineUser()&&name!==S.profile.name){
    const ok=await claimUsername(name,'onlineStatus');
    if(!ok)return;
  }else if(name&&!validUsername(name)){
    setOnlineStatus('Username harus 3–24 karakter: huruf, angka, titik, atau garis bawah.');
    return;
  }else{
    S.profile={name:name,badge:S.profile.badge||'Q'};
  }
  save();renderAll();renderOnline();
  showToast('Profil detektif','Profil tersimpan',detectiveLabel()+' akan tampil di sertifikat dan leaderboard.');
  scheduleAutoSync();
}
async function supabaseFetch(path,options){
  if(!onlineConfigured())throw new Error('Server online belum dikonfigurasi.');
  const opts=options||{};
  const headers=Object.assign({
    'apikey':onlineConfig.key,
    'Content-Type':'application/json'
  },opts.headers||{});
  /* Publishable key baru (sb_publishable_...) bukan JWT: kirim hanya lewat
     header apikey. Authorization hanya untuk token sesi pengguna, atau
     anon key lama berbentuk JWT demi kompatibilitas. */
  const bearer=(onlineSession&&onlineSession.access_token)||
    (/^eyJ[^.]+\.[^.]+\.[^.]+$/.test(onlineConfig.key)?onlineConfig.key:'');
  if(bearer)headers['Authorization']='Bearer '+bearer;
  const res=await fetch(onlineConfig.url+path,Object.assign({},opts,{headers}));
  const text=await res.text();
  let data=null;
  try{data=text?JSON.parse(text):null;}catch(e){data=text;}
  if(!res.ok){
    const msg=(data&&(data.msg||data.message||data.error_description||data.error))||('Permintaan server gagal ('+res.status+').');
    throw new Error(msg);
  }
  return data;
}
async function loadAdminSettings(){
  IS_ADMIN=false;ADMIN_SETTINGS_READY=false;
  if(!onlineConfigured()){applyGlobalSettings();renderSettingsAccess();return;}
  try{
    const rows=await supabaseFetch('/rest/v1/app_settings?select=enabled,sound,scare&id=eq.1');
    if(rows&&rows.length)GLOBAL_SETTINGS={enabled:!!rows[0].enabled,sound:!!rows[0].sound,scare:!!rows[0].scare};
    ADMIN_SETTINGS_READY=true;
  }catch(e){
    /* schema-admin.sql belum dijalankan: pakai default terkunci. */
    GLOBAL_SETTINGS={enabled:true,sound:true,scare:true};
  }
  if(onlineUser()){
    try{IS_ADMIN=(await supabaseFetch('/rest/v1/rpc/is_admin',{method:'POST',body:'{}'}))===true;}
    catch(e){IS_ADMIN=false;}
  }
  applyGlobalSettings();renderSettingsAccess();renderRoleStatus();
  if(IS_ADMIN)adminSettingsMsg(ADMIN_SETTINGS_READY?'Kamu masuk sebagai admin. Sang Pengintai, bunyi, dan jumpscare yang diubah di sini berlaku untuk semua player. Mode uji coba hanya berlaku untuk akun admin di perangkat ini.':'Akun admin terdeteksi, tetapi tabel pengaturan belum siap. Jalankan supabase/schema-admin.sql di Supabase.');
}
async function saveGlobalSettings(){
  if(!IS_ADMIN)return;
  if(!ADMIN_SETTINGS_READY){adminSettingsMsg('Pengaturan belum tersimpan ke server. Jalankan supabase/schema-admin.sql terlebih dahulu.');return;}
  adminSettingsMsg('Menyimpan pengaturan global...');
  try{
    await supabaseFetch('/rest/v1/app_settings?id=eq.1',{
      method:'PATCH',
      headers:{'Prefer':'return=minimal'},
      body:JSON.stringify({enabled:GLOBAL_SETTINGS.enabled,sound:GLOBAL_SETTINGS.sound,scare:GLOBAL_SETTINGS.scare,updated_at:new Date().toISOString(),updated_by:onlineUser()?onlineUser().id:null})
    });
    adminSettingsMsg('Pengaturan global tersimpan dan berlaku untuk semua player.');
  }catch(e){
    adminSettingsMsg('Gagal menyimpan pengaturan global: '+e.message);
    loadAdminSettings();
  }
}
function storeSession(data){
  if(data&&data.access_token){
    onlineSession={access_token:data.access_token,refresh_token:data.refresh_token||'',user:data.user||null};
    try{localStorage.setItem(ONLINE_SESSION_KEY,JSON.stringify(onlineSession));}catch(e){}
    return true;
  }
  return false;
}
function usernameSuggestion(){
  const user=onlineUser()||{};
  const meta=user.user_metadata||{};
  const raw=meta.full_name||meta.name||String(user.email||'').split('@')[0]||'';
  let name=String(raw).normalize('NFKD').replace(/[^A-Za-z0-9_.]+/g,'_').replace(/^_+|_+$/g,'').slice(0,24);
  if(name.length<3)name=(name+'_sql').slice(0,24);
  return validUsername(name)?name:'detektif_sql';
}
function openUsername(){
  const input=$('usernameInput');
  if(input&&!input.value)input.value=usernameSuggestion();
  $('usernameStatus').textContent='';
  openModal('mUsername');
  setTimeout(()=>{if(input){input.focus();input.select();}},50);
}
async function ensureUsername(){
  if(!onlineUser())return false;
  if(validUsername(S.profile.name))return true;
  try{
    const rows=await supabaseFetch('/rest/v1/profiles?select=detective_name,username,badge&id=eq.'+encodeURIComponent(onlineUser().id));
    const row=rows&&rows[0];
    const name=row&&(row.username||row.detective_name);
    if(validUsername(name)){
      S.profile={name:name.trim(),badge:(row&&row.badge)||S.profile.badge||'Q'};
      save();renderAll();renderOnline();
      return true;
    }
  }catch(e){/* kolom username mungkin belum ada; modal tetap dibuka */}
  openUsername();
  return false;
}
async function claimUsername(name,statusId){
  const username=String(name||'').trim();
  const setStatus=t=>{const el=$(statusId||'usernameStatus');if(el)el.textContent=t;};
  if(!validUsername(username)){
    setStatus('Username harus 3–24 karakter: huruf, angka, titik, atau garis bawah. Nama “Kamu”, “Detektif”, dan “Admin” tidak bisa dipakai.');
    return false;
  }
  if(!onlineUser()){setStatus('Login terlebih dahulu untuk membuat username.');return false;}
  setStatus('Memeriksa username...');
  try{
    await supabaseRpc('claim_username',{p_username:username});
  }catch(e){
    if(/claim_username|schema cache|PGRST202|Could not find the function/i.test(e.message||'')){
      /* Cadangan sebelum schema-username.sql dijalankan: cek nama publik
         yang sudah tampil di leaderboard, lalu simpan profil sendiri. */
      try{
        const rows=await supabaseFetch('/rest/v1/scores?select=user_id,detective_name&limit=100');
        if((rows||[]).some(r=>r.user_id!==onlineUser().id&&String(r.detective_name||'').toLowerCase()===username.toLowerCase())){
          setStatus('Username sudah dipakai player lain. Pilih username lain.');
          return false;
        }
        await supabaseFetch('/rest/v1/profiles?on_conflict=id',{
          method:'POST',
          headers:{'Prefer':'resolution=merge-duplicates,return=minimal'},
          body:JSON.stringify({id:onlineUser().id,detective_name:username,badge:S.profile.badge,updated_at:new Date().toISOString()})
        });
      }catch(fallbackError){
        setStatus('Gagal menyimpan username: '+fallbackError.message);
        return false;
      }
    }else{
      setStatus(e.message||'Username tidak bisa dipakai.');
      return false;
    }
  }
  S.profile.name=username;
  save();renderAll();renderOnline();
  setStatus('Username tersimpan.');
  return true;
}
async function authRequest(mode,src){
  const p=src==='login'?'login':'online';
  const email=$(p+'Email').value.trim(),password=$(p+'Password').value;
  if(!onlineConfigured()){setOnlineStatus('Simpan konfigurasi server Supabase terlebih dahulu.');return;}
  if(!/^\S+@\S+\.\S+$/.test(email)||password.length<6){
    setOnlineStatus('Isi email yang valid dan kata sandi minimal 6 karakter.');return;
  }
  setOnlineStatus(mode==='signup'?'Mendaftarkan akun...':'Memproses masuk...');
  try{
    const data=await supabaseFetch(mode==='signup'?'/auth/v1/signup':'/auth/v1/token?grant_type=password',{
      method:'POST',body:JSON.stringify({email,password})
    });
    if(storeSession(data)){
      $(p+'Password').value='';
      renderOnline();await loadAdminSettings();
      startPresenceHeartbeat();refreshWeeklyKiller();
      const hasUsername=await ensureUsername();
      if(hasUsername){
        if(src==='login')enterGame();
        setOnlineStatus('Berhasil masuk. Memeriksa progres cloud...');
        await afterSignIn();
      }
    }else{
      setOnlineStatus('Pendaftaran diterima. Periksa email untuk konfirmasi, lalu kembali dan tekan Masuk.');
    }
  }catch(e){
    if(src==='login'&&mode==='signin'&&/invalid|credentials|password|kata sandi/i.test(e.message||'')){
      $('btnLoginRecover').hidden=false;
      setOnlineStatus('Email atau kata sandi salah. Periksa lagi, atau tekan Lupa kata sandi.');
    }else setOnlineStatus('Gagal: '+e.message);
  }
}
async function afterSignIn(){
  if(!(await ensureUsername()))return;
  try{
    const rows=await supabaseFetch('/rest/v1/progress?select=updated_at,points,quests_solved&user_id=eq.'+encodeURIComponent(onlineUser().id));
    if(rows&&rows.length){
      const row=rows[0];
      const cloudBetter=(row.quests_solved||0)>solvedCount()||
        ((row.quests_solved||0)===solvedCount()&&(row.points||0)>totalPoints());
      if(cloudBetter){
        await syncDown(false);
        return;
      }
    }
    await syncUp(false);
  }catch(e){
    setSyncStatus('Masuk berhasil, tetapi pemeriksaan cloud gagal: '+e.message+' Pastikan supabase/schema.sql sudah dijalankan.');
  }
}
async function signOut(){
  if(!onlineUser()){showView('login');return;}
  try{await syncUp(false);}catch(e){}
  try{if(onlineConfigured()&&onlineSession)await supabaseFetch('/auth/v1/logout',{method:'POST',body:'{}'});}catch(e){}
  onlineSession=null;IS_ADMIN=false;S.test=false;weeklyKillerStatus=null;
  stopPresenceHeartbeat();
  try{localStorage.removeItem(ONLINE_SESSION_KEY);}catch(e){}
  renderOnline();renderSettingsAccess();refreshWeeklyKiller();loadAdminSettings();
  closeModals();showView('login');
  setOnlineStatus('Kamu sudah keluar. Login lagi untuk melanjutkan investigasi.');
}
async function recoverPassword(src){
  const email=$(src==='login'?'loginEmail':'onlineEmail').value.trim();
  if(!onlineConfigured()){setOnlineStatus('Server online belum dikonfigurasi oleh pemilik situs.');return;}
  if(!/^\S+@\S+\.\S+$/.test(email)){setOnlineStatus('Isi email akunmu terlebih dahulu, lalu tekan Lupa kata sandi.');return;}
  setOnlineStatus('Mengirim tautan reset kata sandi...');
  try{
    await supabaseFetch('/auth/v1/recover?redirect_to='+encodeURIComponent(location.href.split('#')[0]),{
      method:'POST',body:JSON.stringify({email})
    });
    setOnlineStatus('Jika email itu terdaftar, tautan reset kata sandi sudah dikirim. Periksa kotak masuk dan folder spam.');
  }catch(e){setOnlineStatus('Gagal mengirim tautan reset: '+e.message);}
}
async function resetPassword(){
  const password=$('newPassword').value;
  if(password.length<6){setOnlineStatus('Kata sandi baru minimal 6 karakter.');return;}
  try{
    await supabaseFetch('/auth/v1/user',{method:'PUT',body:JSON.stringify({password})});
    $('newPassword').value='';$('resetPasswordBox').hidden=true;
    setOnlineStatus('Kata sandi berhasil diganti. Kamu sudah masuk dan bisa melanjutkan investigasi.');
    renderOnline();
  }catch(e){setOnlineStatus('Gagal mengganti kata sandi: '+e.message);}
}
function signInWithGoogle(){
  if(!onlineConfigured()){openOnline();setOnlineStatus('Server online belum dikonfigurasi oleh pemilik situs. Kamu tetap bisa bermain dalam mode lokal.');return;}
  setOnlineStatus('Mengalihkan ke Google...');
  const redirectTo=location.origin+location.pathname;
  location.href=onlineConfig.url+'/auth/v1/authorize?provider=google&redirect_to='+encodeURIComponent(redirectTo);
}
async function completeOAuthSignIn(){
  try{
    const user=await supabaseFetch('/auth/v1/user');
    if(user&&user.id){
      onlineSession.user=user;
      try{localStorage.setItem(ONLINE_SESSION_KEY,JSON.stringify(onlineSession));}catch(e){}
    }
  }catch(e){}
  renderOnline();await loadAdminSettings();
  if(onlineUser()){
    startPresenceHeartbeat();refreshWeeklyKiller();
    if(await ensureUsername()){
      setOnlineStatus('Berhasil masuk. Memeriksa progres cloud...');
      await afterSignIn();
    }
  }else{
    setOnlineStatus('Masuk dengan Google belum selesai. Coba lagi dari tombol Masuk dengan Google.');
  }
}
function handleRecoveryHash(){
  if(!location.hash.includes('access_token='))return;
  const params=new URLSearchParams(location.hash.slice(1));
  if(params.get('type')!=='recovery'){
    /* Balik dari login Google / konfirmasi email: simpan sesi lalu lengkapi data pengguna. */
    storeSession({access_token:params.get('access_token'),refresh_token:params.get('refresh_token')||'',user:null});
    history.replaceState(null,'',location.pathname+location.search);
    setTimeout(()=>{completeOAuthSignIn().then(()=>{if(onlineUser())enterGame();});},300);
    return;
  }
  storeSession({access_token:params.get('access_token'),refresh_token:params.get('refresh_token')||'',user:null});
  history.replaceState(null,'',location.pathname+location.search);
  setTimeout(()=>{
    openOnline();
    $('resetPasswordBox').hidden=false;
    setOnlineStatus('Tautan reset diterima. Isi kata sandi baru untuk menyelesaikan pemulihan akun.');
  },300);
}
function scorePayload(pointsAdjustment){
  return{
    user_id:onlineUser().id,
    detective_name:detectiveName(),
    points:totalPoints(),
    points_adjustment:pointsAdjustment||0,
    accusation_score:S.accusation?S.accusation.score:0,
    quests_solved:solvedCount(),
    clean_quests:cleanCount(),
    updated_at:new Date().toISOString()
  };
}
async function syncUp(manual){
  if(!onlineUser()){if(manual)setSyncStatus('Masuk terlebih dahulu untuk mengunggah progres.');return;}
  if(!validUsername(S.profile.name)){openUsername();return;}
  if(syncing)return;
  syncing=true;setSyncStatus('Mengunggah progres ke cloud...');
  try{
    const now=new Date().toISOString();
    await supabaseFetch('/rest/v1/profiles?on_conflict=id',{
      method:'POST',
      headers:{'Prefer':'resolution=merge-duplicates,return=minimal'},
      body:JSON.stringify({id:onlineUser().id,detective_name:detectiveName(),badge:S.profile.badge,updated_at:now})
    });
    await supabaseFetch('/rest/v1/progress?on_conflict=user_id',{
      method:'POST',
      headers:{'Prefer':'resolution=merge-duplicates,return=minimal'},
      body:JSON.stringify({
        user_id:onlineUser().id,state:S,points:totalPoints(),
        accusation_score:S.accusation?S.accusation.score:0,
        quests_solved:solvedCount(),updated_at:now
      })
    });
    /* Poin curian Killer Mingguan hidup di scores.points_adjustment.
       Baca nilai server dulu dan sertakan apa adanya supaya sinkronisasi
       progres quest tidak menghapus hasil curian/kehilangan poin. */
    let adjustment=null,adjustmentKnown=false,legacyScores=false;
    try{
      const adjRows=await supabaseFetch('/rest/v1/scores?select=points_adjustment&user_id=eq.'+encodeURIComponent(onlineUser().id));
      adjustment=adjRows&&adjRows.length?(adjRows[0].points_adjustment||0):0;
      adjustmentKnown=true;
    }catch(adjErr){
      if(/points_adjustment/.test(adjErr.message))legacyScores=true;
    }
    let scoreSkipped=false;
    if(IS_ADMIN){
      /* Admin tetap bisa bermain dan cloud save, tetapi tidak ikut leaderboard. */
      scoreSkipped=false;
    }else if(adjustmentKnown||legacyScores){
      const payload=scorePayload(adjustment||0);
      if(legacyScores)delete payload.points_adjustment;
      await supabaseFetch('/rest/v1/scores?on_conflict=user_id',{
        method:'POST',
        headers:{'Prefer':'resolution=merge-duplicates,return=minimal'},
        body:JSON.stringify(payload)
      });
    }else{
      /* Adjustment tidak terbaca (mis. jaringan putus): lewati bagian skor
         daripada menimpa poin curian dengan 0. Profil & progres tetap naik. */
      scoreSkipped=true;
    }
    setSyncStatus(scoreSkipped
      ?'Progres tersinkron, tetapi skor leaderboard dilewati sekali ini agar poin Killer Mingguan tidak tertimpa. Sinkronkan lagi nanti.'
      :(IS_ADMIN?'Progres admin tersinkron ke cloud. Admin tidak ditampilkan di leaderboard.':'Progres tersinkron ke cloud pada '+new Date().toLocaleTimeString('id-ID')+'.'));
    renderProfileLine();
  }catch(e){
    setSyncStatus('Sinkronisasi gagal: '+e.message+' Progres lokal tetap aman; coba lagi saat online.');
    if(manual)showToast('Cloud save','Sinkronisasi gagal','Periksa koneksi dan konfigurasi Supabase.');
  }finally{syncing=false;}
}
async function syncDown(manual){
  if(!onlineUser()){if(manual)setSyncStatus('Masuk terlebih dahulu untuk mengunduh progres.');return;}
  if(manual&&!(await askConfirm('Unduh progres cloud?','Progres lokal di perangkat ini akan ditimpa oleh progres cloud.','Unduh')))return;
  setSyncStatus('Mengunduh progres dari cloud...');
  try{
    const rows=await supabaseFetch('/rest/v1/progress?select=state,updated_at&user_id=eq.'+encodeURIComponent(onlineUser().id));
    if(!rows||!rows.length){setSyncStatus('Belum ada progres cloud untuk akun ini. Unggah progres lokal terlebih dahulu.');return;}
    S=sanitizeState(rows[0].state);S.enabled=GLOBAL_SETTINGS.enabled;S.sound=GLOBAL_SETTINGS.sound;S.scare=GLOBAL_SETTINGS.scare;if(!IS_ADMIN)S.test=false;
    keyCache={};shownNodes.clear();shownEdges.clear();lastRun=null;
    $('sql').dataset.q='';$('sandboxSql').value=S.sandboxDraft||'SELECT * FROM artifacts;';
    save();syncSettings();setMode(S.mode);tick();renderAll();syncSqlEditor($('sandboxSql'));
    setSyncStatus('Progres cloud berhasil diunduh dan diterapkan.');
    showToast('Cloud save','Progres cloud diterapkan','Selamat datang kembali, '+detectiveLabel()+'.');
  }catch(e){setSyncStatus('Unduh progres gagal: '+e.message);}
}
function scheduleAutoSync(){
  if(!S.autoSync||!onlineConfigured()||!onlineUser()||!navigator.onLine)return;
  clearTimeout(syncTimer);
  syncTimer=setTimeout(()=>{syncUp(false);},2500);
}
let leadRows=[],leadFilter='all',leadSearch='';
function leadComposite(r){
  const effective=(r.points||0)+(r.points_adjustment||0);
  return Math.round(((effective/3550)*70+((r.accusation_score||0)/100)*20+((r.clean_quests||0)/16)*10)*10)/10;
}
function leadGrade(score){return score>=85?'A':score>=70?'B':score>=55?'C':score>=40?'D':'E';}
function leadName(r){return validUsername(r.detective_name)?r.detective_name:'Detektif';}
function renderLead(){
  const now=Date.now();
  const days=leadFilter==='week'?7:leadFilter==='month'?30:0;
  let rows=leadRows.filter(r=>!days||(r.updated_at&&now-new Date(r.updated_at).getTime()<=days*864e5));
  const allRanked=[...rows].sort((a,b)=>leadComposite(b)-leadComposite(a)||((b.points||0)+(b.points_adjustment||0))-((a.points||0)+(a.points_adjustment||0)));
  const me=onlineUser()&&onlineUser().id;
  const myIndex=allRanked.findIndex(r=>r.user_id===me);
  const mine=myIndex>=0?allRanked[myIndex]:{detective_name:detectiveName(),points:totalPoints(),points_adjustment:0,accusation_score:S.accusation?S.accusation.score:0,quests_solved:solvedCount(),clean_quests:cleanCount()};
  const myScore=leadComposite(mine);
  if(leadSearch)rows=allRanked.filter(r=>leadName(r).toLowerCase().includes(leadSearch));
  else rows=allRanked;
  const top=allRanked.slice(0,3);
  const topHtml=top.length?'<h3 style="margin:4px 0 0">Tiga detektif teratas</h3><div class="lead-top3">'+top.map((r,i)=>
    '<figure class="polaroid"><div class="polaroid-photo">'+esc(initials(leadName(r)))+'</div><figcaption><small>#'+(i+1)+' · DETEKTIF</small><b>'+esc(leadName(r))+'</b><span>'+((r.points||0)+(r.points_adjustment||0))+' poin · '+r.quests_solved+' quest · nilai '+leadGrade(leadComposite(r))+'</span></figcaption></figure>'
  ).join('')+'</div>':'';
  const tableRows=rows.map(r=>{
    const rank=allRanked.indexOf(r)+1,score=leadComposite(r),effective=(r.points||0)+(r.points_adjustment||0);
    return '<tr'+(r.user_id===me?' class="cur"':'')+'><td class="lead-rank">#'+rank+'<span class="lead-role">DETEKTIF</span></td><td><b>'+esc(leadName(r))+'</b>'+(r.user_id===me?' <span class="note">(kamu)</span>':'')+'</td><td>'+r.quests_solved+' / '+QUESTS.length+'</td><td>'+effective+'</td><td><span class="lead-grade">'+leadGrade(score)+'</span></td><td>'+score.toFixed(1)+'</td><td><button class="btn small" type="button" data-lead-detail="'+esc(r.user_id)+'" aria-label="Detail '+esc(leadName(r))+'">&#8964;</button></td></tr>'+
      '<tr class="lead-detail" id="leadDetail-'+esc(r.user_id)+'" hidden><td colspan="7">Quest bersih: '+(r.clean_quests||0)+' · Skor deduksi: '+(r.accusation_score?r.accusation_score+'/100':'belum ada')+' · Terakhir sinkron: '+(r.updated_at?new Date(r.updated_at).toLocaleString('id-ID'):'-')+'</td></tr>';
  }).join('');
  $('leadBody').innerHTML=
    '<section class="lead-own"><div><small>'+esc(detectiveName())+' · '+(leadFilter==='week'?'Minggu Ini':leadFilter==='month'?'Bulan Ini':'Semua Waktu')+'</small><b>'+esc(rankName())+'</b></div>'+
    '<div><small>Peringkat</small><b>'+(myIndex>=0?'#'+(myIndex+1):'-')+'</b></div>'+
    '<div><small>Quest selesai</small><b>'+mine.quests_solved+'</b></div>'+
    '<div><small>Total poin</small><b>'+((mine.points||0)+(mine.points_adjustment||0))+'</b></div>'+
    '<div><small>Skor komposit</small><b>'+myScore.toFixed(1)+'</b></div></section>'+
    '<section class="lead-filters"><div class="lead-filter-row">'+
      [['all','Semua Waktu'],['week','Minggu Ini'],['month','Bulan Ini']].map(f=>'<button class="btn" type="button" data-lead-filter="'+f[0]+'" aria-pressed="'+(leadFilter===f[0])+'">'+f[1]+'</button>').join('')+
    '</div><label class="label" for="leadSearch">Cari username</label><input id="leadSearch" class="search-input lead-search" type="search" placeholder="Cari username..." value="'+esc(leadSearch)+'"></section>'+
    topHtml+
    (rows.length?'<div class="lead-table-wrap"><table class="lead-table"><thead><tr><th>Peringkat</th><th>Username</th><th>Quest</th><th>Poin</th><th>Grade</th><th>Skor komposit</th><th></th></tr></thead><tbody>'+tableRows+'</tbody></table></div>'
      :'<p class="note">Belum ada detektif pada filter ini. Selesaikan quest dan sinkronkan progres untuk tampil di leaderboard.</p>')+
    '<p class="note" style="margin-top:10px">Skor komposit dihitung dari poin efektif, skor deduksi, dan quest bersih. Filter minggu/bulan memakai waktu sinkronisasi terakhir.</p>';
}
async function openLead(){
  showView('lead');
  $('leadBody').innerHTML='<p class="note">Memuat leaderboard online...</p>';
  if(!onlineConfigured()){
    leadRows=[];renderLead();
    return;
  }
  try{
    try{
      leadRows=await supabaseFetch('/rest/v1/scores?select=user_id,detective_name,points,points_adjustment,accusation_score,quests_solved,clean_quests,updated_at&limit=100');
    }catch(colErr){
      if(!/points_adjustment|clean_quests|updated_at/.test(colErr.message))throw colErr;
      leadRows=await supabaseFetch('/rest/v1/scores?select=user_id,detective_name,points,accusation_score,quests_solved&limit=100');
    }
    leadRows=leadRows||[];
    renderLead();
  }catch(e){
    leadRows=[];renderLead();
    $('leadBody').insertAdjacentHTML('afterbegin','<p class="note" style="margin-bottom:10px">Leaderboard online tidak bisa dimuat: '+esc(e.message)+'</p>');
  }
}
$('leadBody').addEventListener('click',e=>{
  const f=e.target.closest('[data-lead-filter]');
  if(f){leadFilter=f.dataset.leadFilter;renderLead();return;}
  const d=e.target.closest('[data-lead-detail]');
  if(d){const row=$('leadDetail-'+d.dataset.leadDetail);if(row)row.hidden=!row.hidden;}
});
$('leadBody').addEventListener('input',e=>{
  if(e.target.id!=='leadSearch')return;
  leadSearch=e.target.value.trim().toLowerCase();
  const pos=e.target.selectionStart;
  renderLead();
  const input=$('leadSearch');input.focus();input.setSelectionRange(pos,pos);
});
/* ---------- Killer Mingguan ----------
   Satu member diundi random tiap minggu menjadi killer. Undangan dikirim
   lewat email oleh pemilik situs; status killer hanya aktif pukul
   20.00–05.00 WITA, di luar itu ia detektif biasa. Killer bisa mencuri
   10 poin dari pemain yang sedang aktif, sekali per korban per malam.
   Semua aturan divalidasi server (supabase/schema-killer.sql). */
let presenceTimer=null;
let weeklyKillerStatus=null;
function renderLandingAuth(){
  renderLandingTopLead();
  const nav=$('lMasuk');
  const user=onlineUser();
  if(nav)nav.textContent=user?'Masuk':'Masuk / Daftar';
  renderRoleStatus();
}
async function supabaseRpc(name,args){
  return supabaseFetch('/rest/v1/rpc/'+name,{method:'POST',body:JSON.stringify(args||{})});
}
function killerSchemaMissing(e){
  return /my_killer_status|respond_killer_invite|steal_points|active_players|player_presence|killer_weeks|schema cache|PGRST202|does not exist|Could not find the function/i.test((e&&e.message)||'');
}
async function sendPresence(){
  if(!onlineConfigured()||!onlineUser()||!navigator.onLine)return;
  try{
    await supabaseFetch('/rest/v1/player_presence?on_conflict=user_id',{
      method:'POST',
      headers:{'Prefer':'resolution=merge-duplicates,return=minimal'},
      body:JSON.stringify({user_id:onlineUser().id,detective_name:detectiveName(),last_seen:new Date().toISOString()})
    });
  }catch(e){/* schema-killer.sql belum dijalankan / offline: diam saja */}
}
function startPresenceHeartbeat(){
  stopPresenceHeartbeat();
  if(!onlineConfigured()||!onlineUser())return;
  sendPresence();
  presenceTimer=setInterval(sendPresence,60000);
}
function stopPresenceHeartbeat(){
  if(presenceTimer){clearInterval(presenceTimer);presenceTimer=null;}
}
function killerPanelHtml(html){const el=$('killerPanel');if(el)el.innerHTML=html;}
async function refreshWeeklyKiller(){
  const panel=$('killerPanel');
  if(!panel)return;
  if(!onlineConfigured()){
    killerPanelHtml('<p class="note">Killer Mingguan butuh server online. Mode lokal tetap bisa dimainkan penuh.</p>');
    return;
  }
  if(!onlineUser()){
    killerPanelHtml('<p class="note">Masuk terlebih dahulu untuk melihat status killer. Killer minggu ini diundi random dari member dan undangannya dikirim lewat email; status killer hanya aktif pukul 20.00–05.00 WITA.</p>');
    return;
  }
  killerPanelHtml('<p class="note">Memuat status killer...</p>');
  try{
    const rows=await supabaseRpc('my_killer_status');
    const st=(rows&&rows[0])||{status:'none',is_active_hours:false,stolen_points:0};
    weeklyKillerStatus=st;renderRoleStatus();
    if(st.status==='invited'){
      killerPanelHtml(
        '<p class="note"><b>Kamu terpilih menjadi Killer Mingguan.</b> Undangan ini rahasia. '+
        'Status killer hanya aktif pukul 20.00–05.00 WITA; di jam biasa kamu detektif biasa seperti pemain lain. '+
        'Saat aktif, kamu bisa mencuri 10 poin dari pemain yang sedang aktif, sekali per korban per malam.</p>'+
        '<div class="runrow"><button class="btn primary" type="button" data-killer-respond="accept">Terima undangan killer</button>'+
        '<button class="btn" type="button" data-killer-respond="decline">Tolak</button></div>');
      return;
    }
    if(st.status==='accepted'&&!st.is_active_hours){
      killerPanelHtml(
        '<p class="note"><b>Kamu killer minggu ini</b>, tetapi sekarang jam biasa: statusmu detektif biasa seperti pemain lain sampai pukul 20.00 WITA. '+
        'Poin yang sudah kamu curi minggu ini: <b>'+(st.stolen_points||0)+'</b>.</p>');
      return;
    }
    if(st.status==='accepted'&&st.is_active_hours){
      const players=await supabaseRpc('active_players');
      const list=(players||[]).map(pl=>
        '<div class="runrow" style="justify-content:space-between;align-items:center">'+
        '<span>'+esc(pl.detective_name||'Detektif')+' · '+pl.effective_points+' poin</span>'+
        '<button class="btn small" type="button" data-steal="'+esc(pl.user_id)+'"'+(pl.effective_points>0?'':' disabled')+'>Curi 10 poin</button></div>'
      ).join('');
      killerPanelHtml(
        '<p class="note"><b>Status killer aktif</b> sampai pukul 05.00 WITA. Poin yang sudah kamu curi minggu ini: <b>'+(st.stolen_points||0)+'</b>. '+
        'Pilih pemain yang sedang aktif untuk mencuri 10 poin (sekali per korban per malam).</p>'+
        (list||'<p class="note">Belum ada pemain lain yang aktif saat ini.</p>'));
      return;
    }
    if(st.status==='declined'){
      killerPanelHtml('<p class="note">Kamu menolak undangan killer minggu ini. Undian diulang untuk member lain; minggu depan killer diundi lagi secara random.</p>');
      return;
    }
    killerPanelHtml('<p class="note">Killer minggu ini diundi random dari member yang sudah pernah mengunggah skor, dan undangannya dikirim lewat email. Status killer hanya aktif pukul 20.00–05.00 WITA; di luar jam itu killer adalah detektif biasa. Periksa emailmu tiap awal minggu.</p>');
  }catch(e){
    if(killerSchemaMissing(e)){
      killerPanelHtml('<p class="note">Fitur Killer Mingguan belum diaktifkan pemilik situs. Pemilik situs perlu menjalankan <code>supabase/schema-killer.sql</code> sekali di SQL Editor Supabase (panduan di README-online.md).</p>');
    }else{
      killerPanelHtml('<p class="note">Status killer tidak bisa dimuat: '+esc(e.message)+'</p>');
    }
  }
}
async function respondWeeklyKiller(accept){
  try{
    await supabaseRpc('respond_killer_invite',{accept:!!accept});
    showToast('Killer Mingguan',accept?'Undangan diterima':'Undangan ditolak',
      accept?'Status killer aktif pukul 20.00–05.00 WITA. Di jam biasa kamu detektif biasa.':'Undian killer minggu ini diulang untuk member lain.');
  }catch(e){
    showToast('Killer Mingguan','Gagal menjawab undangan',e.message);
  }
  refreshWeeklyKiller();
}
async function stealWeeklyPoints(victimId,btn){
  if(btn)btn.disabled=true;
  try{
    const rows=await supabaseRpc('steal_points',{victim:victimId});
    const r=(rows&&rows[0])||{};
    showToast('Killer Mingguan','Berhasil mencuri '+(r.stolen_points||10)+' poin',
      'Poin '+(r.victim_name||'korban')+' berkurang. Sisa poin efektifnya '+(r.victim_effective_points??'-')+'.');
  }catch(e){
    showToast('Killer Mingguan','Pencurian gagal',e.message);
  }
  refreshWeeklyKiller();
}
async function installApp(){
  if(installPrompt){
    installPrompt.prompt();
    const choice=await installPrompt.userChoice.catch(()=>null);
    if(choice&&choice.outcome==='accepted')showToast('DeadQuery','Aplikasi dipasang','DeadQuery sekarang bisa dibuka dari layar utama dan dipakai offline.');
    installPrompt=null;renderOnline();return;
  }
  openOnline();
  setOnlineStatus('Tombol pasang otomatis belum tersedia di browser ini. Di Chrome/Edge gunakan menu browser → Pasang aplikasi. Di iPhone/iPad gunakan Bagikan → Tambahkan ke Layar Utama. PWA dan mode offline aktif setelah DeadQuery dibuka dari alamat HTTPS atau localhost.');
}
window.addEventListener('beforeinstallprompt',e=>{
  e.preventDefault();installPrompt=e;
  if(!$('mOnline').hidden)renderOnline();
});
window.addEventListener('appinstalled',()=>{
  installPrompt=null;
  showToast('DeadQuery','Aplikasi terpasang','Mode offline siap. Selamat menyelidiki.');
});
window.addEventListener('online',()=>{showToast('Koneksi','Kamu kembali online','Sinkronisasi cloud bisa dilanjutkan.');scheduleAutoSync();});
window.addEventListener('offline',()=>{showToast('Koneksi','Kamu sedang offline','Progres tetap tersimpan lokal di perangkat ini.');});
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1')){
  window.addEventListener('load',()=>{
    navigator.serviceWorker.register('sw.js').then(reg=>{
      reg.addEventListener('updatefound',()=>{
        const worker=reg.installing;
        if(worker)worker.addEventListener('statechange',()=>{
          if(worker.state==='installed'&&navigator.serviceWorker.controller){
            showToast('DeadQuery','Versi baru tersedia','Muat ulang halaman untuk memakai versi terbaru.');
          }
        });
      });
    }).catch(()=>{});
  });
}
$('btnProfileSave')?.addEventListener('click',saveProfile);
$('btnLoginGoogle').addEventListener('click',signInWithGoogle);
$('btnLoginSignIn').addEventListener('click',()=>authRequest('signin','login'));
$('btnLoginSignUp').addEventListener('click',()=>authRequest('signup','login'));
$('btnLoginRecover').addEventListener('click',()=>recoverPassword('login'));
$('btnLoginBack').addEventListener('click',()=>showView('landing'));
$('loginPassword').addEventListener('keydown',e=>{if(e.key==='Enter')authRequest('signin','login');});
['loginEmail','loginPassword'].forEach(id=>$(id).addEventListener('input',()=>{$('btnLoginRecover').hidden=true;}));
$('killerPanel').addEventListener('click',e=>{
  const respond=e.target.closest('[data-killer-respond]');
  if(respond){respondWeeklyKiller(respond.dataset.killerRespond==='accept');return;}
  const steal=e.target.closest('[data-steal]');
  if(steal)stealWeeklyPoints(steal.dataset.steal,steal);
});
$('btnNavSignOut').addEventListener('click',signOut);
$('avatarBtn')?.addEventListener('click',openOnline);
$('btnLeadRefresh')?.addEventListener('click',openLead);
$('btnLandingLead')?.addEventListener('click',openLead);
document.querySelectorAll('[data-home]').forEach(b=>b.addEventListener('click',()=>{if(onlineConfigured()&&!onlineUser())showView('login');else showView('home');}));
document.querySelectorAll('[data-badge-filter]').forEach(b=>b.addEventListener('click',()=>{
  window.__badgeFilter=b.dataset.badgeFilter;
  document.querySelectorAll('[data-badge-filter]').forEach(x=>x.classList.toggle('active',x===b));
  renderDash();
}));
$('confirmOk').addEventListener('click',()=>settleConfirm(true));
$('confirmCancel').addEventListener('click',()=>settleConfirm(false));
$('btnUsernameSave').addEventListener('click',async()=>{if(await claimUsername($('usernameInput').value,'usernameStatus')){closeModals();enterGame();await afterSignIn();}});
$('usernameInput').addEventListener('keydown',e=>{if(e.key==='Enter')$('btnUsernameSave').click();});
$('btnResetPassword').addEventListener('click',resetPassword);
handleRecoveryHash();
loadAdminSettings();
renderLandingAuth();
startPresenceHeartbeat();

/* ---------- Mulai ---------- */
setupSqlEditor('sql','sqlHighlight','sqlComplete',null);
$('sandboxSql').value=S.sandboxDraft||'SELECT * FROM artifacts;';
setupSqlEditor('sandboxSql','sandboxHighlight','sandboxComplete',ta=>{S.sandboxDraft=ta.value;save();});
if(!avail(S.current))S.current=1;
setMode(S.mode==='map'?'map':'dash');
tick();renderAll();initMap();

setInterval(()=>{tick();renderStats();},20000);
renderKillerTheme();
setInterval(renderKillerTheme,30000);
setInterval(()=>{if(document.body.classList.contains('killer-active'))renderKillerTheme();},1000);
if(typeof initSqlJs==='function')initDb();
else sqlFailed();
})();

function scaryAmbience(){
  if(!S.sound)return;
  try{const c=getCtx(),t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(55,t);o.frequency.linearRampToValueAtTime(42,t+2.4);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.08,t+.3);g.gain.exponentialRampToValueAtTime(.001,t+2.6);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+2.7);}catch(e){}
}
let bellReturnLast=0;
function bellOnReturn(){if(curView==='landing'||curView==='login')return;const now=Date.now();if(now-bellReturnLast<3000)return;bellReturnLast=now;bell('info');scaryAmbience();}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)bellOnReturn();});
window.addEventListener('focus',bellOnReturn);
window.addEventListener('pageshow',bellOnReturn);
function scheduleScaryRandom(){
  setTimeout(()=>{
    if(curView!=='landing'&&curView!=='login'&&Math.random()<.75)scaryAmbience();
    scheduleScaryRandom();
  },45000+Math.random()*75000);
}
scheduleScaryRandom();
