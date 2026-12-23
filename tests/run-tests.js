'use strict';
/*
 * Tes otomatis DeadQuery (Paket Fondasi).
 * Jalankan dari folder DeadQuery:  node tests/run-tests.js
 * Membutuhkan Node.js 22.5+ (memakai modul bawaan node:sqlite).
 */
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
const js = fs.readFileSync(path.join(root, 'script.js'), 'utf8');

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log('  ok - ' + name);
}
function extract(pattern, label) {
  const m = js.match(pattern);
  assert.ok(m, 'Tidak bisa mengekstrak ' + label + ' dari script.js');
  return m[1];
}
function evalLiteral(pattern, label) {
  return new Function('return (' + extract(pattern, label) + ');')();
}

const SEED = extract(/const SEED=`([\s\S]*?)`;/, 'SEED');
const QUESTS = evalLiteral(/const QUESTS=(\[[\s\S]*?\n\]);/, 'QUESTS');
const THREADS = evalLiteral(/const THREADS=(\{[\s\S]*?\n\});/, 'THREADS');
const BN = evalLiteral(/const BN=(\[[\s\S]*?\n\]);/, 'BN');
const EDGES = evalLiteral(/const EDGES=(\{[\s\S]*?\n\});/, 'EDGES');
const QUEST_THREADS = evalLiteral(/const QUEST_THREADS=(\{[^}]*\});/, 'QUEST_THREADS');
const gradeSlice = js.slice(js.indexOf('function norm'), js.indexOf('function table'));
const { grade } = new Function(gradeSlice + ';return { grade };')();

let DatabaseSync;
try {
  ({ DatabaseSync } = require('node:sqlite'));
} catch (e) {
  console.error('Tes membutuhkan Node.js 22.5+ dengan modul node:sqlite.');
  process.exit(1);
}
const db = new DatabaseSync(':memory:');
db.exec(SEED);
function runSql(sql) {
  const stmt = db.prepare(sql);
  const cols = stmt.columns().map(c => c.name);
  const rows = stmt.all().map(row => cols.map(c => row[c]));
  return { cols, rows };
}

console.log('Data kasus & kunci jawaban');
test('ada 16 quest dengan id 1-16 (dua sesi)', () => {
  assert.deepStrictEqual(QUESTS.map(q => q.id), [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16]);
});
test('seed berisi 8 tabel kasus dua sesi', () => {
  const names = runSql("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").rows.map(r => r[0]);
  assert.deepStrictEqual(names, ['access_logs', 'artifacts', 'evidence', 'loans', 'locations', 'suspects', 'victims', 'visitors']);
});
QUESTS.forEach(q => {
  test('kunci quest ' + q.id + ' (' + q.concept + ') berjalan dan menghasilkan baris', () => {
    const r = runSql(q.key);
    assert.ok(r.cols.length > 0, 'tidak ada kolom');
    assert.ok(r.rows.length > 0, 'tidak ada baris');
    assert.strictEqual(grade(r, r, q.ordered), 'benar');
  });
});
test('quest 8 menunjuk Rendra dan Tomi', () => {
  const names = runSql(QUESTS[7].key).rows.map(r => r[0]).sort();
  assert.deepStrictEqual(names, ['Rendra Wibisono', 'Tomi Ardiansyah']);
});
test('Lukas adalah orang luar (is_insider = 0)', () => {
  assert.strictEqual(runSql("SELECT is_insider FROM suspects WHERE name='Lukas Handoko'").rows[0][0], 0);
});

console.log('Penilaian query');
const key5 = runSql(QUESTS[4].key);
test('urutan kolom bebas', () => {
  const swapped = { cols: [...key5.cols].reverse(), rows: key5.rows.map(r => [...r].reverse()) };
  assert.strictEqual(grade(swapped, key5, false), 'benar');
});
test('urutan baris bebas untuk quest tanpa ORDER BY', () => {
  const shuffled = { cols: key5.cols, rows: [...key5.rows].reverse() };
  assert.strictEqual(grade(shuffled, key5, false), 'benar');
});
test('urutan baris dinilai untuk quest ORDER BY', () => {
  const key7 = runSql(QUESTS[6].key);
  const reversed = { cols: key7.cols, rows: [...key7.rows].reverse() };
  assert.strictEqual(grade(reversed, key7, true), 'nilai');
});
test('kolom salah terdeteksi', () => {
  assert.strictEqual(grade({ cols: ['x', 'y'], rows: key5.rows }, key5, false), 'kolom');
});
test('jumlah baris salah terdeteksi', () => {
  assert.strictEqual(grade({ cols: key5.cols, rows: key5.rows.slice(1) }, key5, false), 'baris');
});
test('nilai salah terdeteksi', () => {
  const rows = key5.rows.map(r => [...r]);
  rows[0][0] = 'Nama Lain';
  assert.strictEqual(grade({ cols: key5.cols, rows }, key5, false), 'nilai');
});
test('nama kolom duplikat ditangani berurutan', () => {
  const key = { cols: ['a', 'a'], rows: [[1, 2]] };
  assert.strictEqual(grade({ cols: ['a', 'a'], rows: [[1, 2]] }, key, true), 'benar');
  assert.strictEqual(grade({ cols: ['a', 'a'], rows: [[2, 1]] }, key, true), 'nilai');
});

console.log('Papan investigasi & benang merah');
test('papan memuat semua korban, tersangka, lokasi, dan bukti', () => {
  const ids = BN.map(n => n.id);
  assert.strictEqual(new Set(ids).size, ids.length, 'id papan duplikat');
  assert.strictEqual(BN.length, 27);
  ['v1', 'v2',
   's1', 's2', 's3', 's4', 's5', 's6', 's7',
   'l1', 'l2', 'l3', 'l4', 'l5', 'l6', 'l7', 'l8',
   'e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e7', 'e8', 'e9', 'e10',
  ].forEach(id => assert.ok(ids.includes(id), 'node ' + id + ' hilang dari papan'));
});
test('semua ujung benang menunjuk node yang ada', () => {
  const ids = new Set(BN.map(n => n.id));
  Object.entries(EDGES).forEach(([thread, edges]) => {
    assert.ok(THREADS[thread], 'benang ' + thread + ' tidak ada di THREADS');
    edges.forEach(([a, b]) => {
      assert.ok(ids.has(a), a + ' tidak ada di papan');
      assert.ok(ids.has(b), b + ' tidak ada di papan');
    });
  });
});
test('benang lokasi-tersangka mencakup Mira dan Yoga', () => {
  const edges = EDGES['locations|suspects'].map(e => e.join('-'));
  assert.ok(edges.includes('s5-l6'));
  assert.ok(edges.includes('s6-l2'));
});
test('benang hanya dipetakan dari quest pembukti hubungan', () => {
  assert.deepStrictEqual(Object.keys(QUEST_THREADS).map(Number).sort(), [1, 5, 6, 8]);
  Object.values(QUEST_THREADS).flat().forEach(k => assert.ok(THREADS[k], k + ' tidak dikenal'));
  assert.ok(!js.includes('findThreads'), 'logika benang lama masih ada');
  assert.ok(js.includes("if(st==='benar')"), 'benang harus menunggu jawaban benar');
});

console.log('Cerita & fondasi');
test('koran konsisten: dua orang dalam, satu orang luar', () => {
  assert.ok(js.includes('Dua Orang Dalam, Satu Orang Luar'));
  assert.ok(!js.includes('Tiga Orang Dalam'));
  assert.ok(!js.includes('tiga orang dalam'));
});
test('favicon dan metadata berbagi terpasang', () => {
  assert.ok(fs.existsSync(path.join(root, 'favicon.svg')));
  assert.ok(html.includes('rel="icon"'));
  assert.ok(html.includes('property="og:title"'));
  assert.ok(html.includes('name="theme-color"'));
});
test('peringatan jumpscare dan ekspor/impor tersedia', () => {
  ['mWarn', 'btnWarnGo', 'btnExport', 'btnImport', 'importFile', 'transferStatus', 'resultStatus']
    .forEach(id => assert.ok(html.includes('id="' + id + '"'), id + ' hilang dari index.html'));
  assert.ok(js.includes('function exportProgress'));
  assert.ok(js.includes('function importProgress'));
  assert.ok(js.includes('function sanitizeState'));
});
test('query berat dibatasi dan mesin SQL bisa dicoba lagi', () => {
  assert.ok(js.includes('const MAX_ROWS=500'));
  assert.ok(js.includes('truncated'));
  assert.ok(js.includes('recursive'));
  assert.ok(js.includes('function loadSqlEngine'));
  assert.ok(js.includes('Coba muat ulang mesin SQL'));
});
test('font dan class tak terpakai sudah dibersihkan', () => {
  assert.ok(!html.includes('Permanent+Marker'));
  ['layout', 'quests', 'work', 'qlist', 'qitem', 'qt', 'qhead', 'hintbar', 'eylogo', 'teyes', 'logo']
    .forEach(c => assert.ok(!new RegExp('\\.' + c + '(?=[\\s{:.,])').test(css), '.' + c + ' masih ada di CSS'));
  assert.ok(css.includes('.sr-only'));
});

console.log('Sanitasi status (dasar ekspor/impor)');
const stateSlice = js.slice(js.indexOf('function defState'), js.indexOf('function load'));
const { defState, sanitizeState } = new Function('QUESTS', 'THREADS', 'DAILY',
  stateSlice + ';return { defState, sanitizeState };')(QUESTS, THREADS, 5);
test('status bawaan memiliki warnSeen', () => {
  assert.strictEqual(defState().warnSeen, false);
});
test('impor menyaring quest, benang, dan nilai di luar batas', () => {
  const clean = sanitizeState({
    solved: { 1: { pts: 100, clean: true, at: 123 }, 99: { pts: 999 } },
    threads: ['evidence|suspects', 'bogus', 'evidence|suspects'],
    current: 99, meter: 500, mode: 'x',
    notes: { 1: 'halo', 99: 'buang' },
    warnSeen: true,
  });
  assert.deepStrictEqual(Object.keys(clean.solved), ['1']);
  assert.deepStrictEqual(clean.threads, ['evidence|suspects']);
  assert.strictEqual(clean.current, 16);
  assert.strictEqual(clean.meter, 100);
  assert.strictEqual(clean.mode, 'dash');
  assert.deepStrictEqual(clean.notes, { 1: 'halo' });
  assert.strictEqual(clean.warnSeen, true);
});
test('status rusak kembali ke bawaan yang aman', () => {
  const clean = sanitizeState('bukan objek');
  assert.deepStrictEqual(clean.solved, {});
  assert.strictEqual(clean.current, 1);
});

console.log('Paket Gameplay: Tuduhan Akhir');
const ACCUSE_KEY = evalLiteral(/const ACCUSE_KEY=(\{[^}]*\});/, 'ACCUSE_KEY');
const accuseSlice = js.slice(js.indexOf('function endingForScore'), js.indexOf('function updateBestResult'));
const { scoreAccusation, endingForScore } = new Function('ACCUSE_KEY', accuseSlice + ';return { scoreAccusation, endingForScore };')(ACCUSE_KEY);
test('tuduhan sempurna bernilai 100', () => {
  const r = scoreAccusation({ main: 3, accomplices: [4, 1], motive: 'dicoret', evidence: [1, 5, 3] });
  assert.strictEqual(r.score, 100);
  assert.deepStrictEqual(r.parts, { main: 40, accomplices: 30, motive: 10, evidence: 20 });
  assert.strictEqual(r.ending, 'Kasus Ditutup Sempurna');
});
test('urutan kaki tangan dan bukti bebas', () => {
  const r = scoreAccusation({ main: 3, accomplices: [1, 4], motive: 'dicoret', evidence: [3, 1, 5] });
  assert.strictEqual(r.score, 100);
});
test('pelaku utama salah kehilangan 40 poin', () => {
  const r = scoreAccusation({ main: 1, accomplices: [4, 3], motive: 'kontrak', evidence: [1, 5, 3] });
  assert.strictEqual(r.parts.main, 0);
  assert.ok(r.score < 70);
});
test('kaki tangan dan bukti sebagian dinilai proporsional', () => {
  const r = scoreAccusation({ main: 3, accomplices: [4, 7], motive: 'dicoret', evidence: [1, 5, 7] });
  assert.strictEqual(r.parts.accomplices, 5);
  assert.strictEqual(r.parts.evidence, 8);
  assert.strictEqual(r.score, 63);
});
test('empat tingkat akhir tersedia', () => {
  assert.strictEqual(endingForScore(95).title, 'Kasus Ditutup Sempurna');
  assert.strictEqual(endingForScore(75).title, 'Kasus Ditutup');
  assert.strictEqual(endingForScore(50).title, 'Kasus Ditutup dengan Celah');
  assert.strictEqual(endingForScore(20).title, 'Berkas Dikembalikan');
});
test('kunci tuduhan konsisten dengan data kasus', () => {
  assert.strictEqual(runSql('SELECT name FROM suspects WHERE id=' + ACCUSE_KEY.main).rows[0][0], 'Tomi Ardiansyah');
  const accNames = ACCUSE_KEY.accomplices.map(id =>
    runSql('SELECT name FROM suspects WHERE id=' + id).rows[0][0]).sort();
  assert.deepStrictEqual(accNames, ['Lukas Handoko', 'Rendra Wibisono']);
  const evNames = ACCUSE_KEY.evidence.map(id =>
    runSql('SELECT item FROM evidence WHERE id=' + id).rows[0][0]).sort();
  assert.deepStrictEqual(evNames, ['Botol minum klub', 'Bungkus serbuk putih', 'Catatan jadwal minum']);
});
test('status gameplay tersanitasi untuk ekspor/impor', () => {
  const clean = sanitizeState({
    generalNote: 'teori besar',
    accuseDraft: { main: 3, accomplices: [4, 1, 7], motive: 'dicoret', evidence: [1, 5, 3, 9] },
    accusation: { main: 3, accomplices: [4, 1], motive: 'dicoret', evidence: [1, 5, 3], score: 100, ending: 'Kasus Ditutup Sempurna', at: 123 },
    badgesSeen: ['first', 'first', 42], badgesInit: true,
    bestResult: { points: 1450, accusationScore: 100, clean: 8, at: 123 },
  });
  assert.strictEqual(clean.generalNote, 'teori besar');
  assert.deepStrictEqual(clean.accuseDraft.accomplices, [4, 1]);
  assert.deepStrictEqual(clean.accuseDraft.evidence, [1, 5, 3]);
  assert.strictEqual(clean.accusation.score, 100);
  assert.deepStrictEqual(clean.badgesSeen, ['first']);
  assert.strictEqual(clean.bestResult.accusationScore, 100);
  const invalid = sanitizeState({ accusation: { main: 3, accomplices: [4], motive: 'dicoret', evidence: [1] } });
  assert.strictEqual(invalid.accusation, null);
});
test('antarmuka gameplay lengkap', () => {
  ['vAccuse', 'accuseBody', 'avBack', 'vCert', 'certBody', 'btnCertCopy', 'btnCertShare', 'btnCertDownload', 'toastWrap']
    .forEach(id => assert.ok(html.includes('id="' + id + '"'), id + ' hilang dari index.html'));
  ['board', 'lead', 'achievement', 'cert', 'bestiary'].forEach(act =>
    assert.ok(html.includes('data-act="' + act + '"'), 'tombol arsip ' + act + ' hilang'));
  ['function renderAccuse', 'function submitAccuse', 'function checkBadgeUnlocks', 'function openCert',
   'function downloadCert', 'function replaySession', 'generalNote', 'Deduksi Sempurna', 'Pencatat Ulung']
    .forEach(text => assert.ok(js.includes(text), text + ' hilang dari script.js'));
  assert.ok(css.includes('.toast'));
  assert.ok(css.includes('.accuse-form'));
  assert.ok(css.includes('.cert'));
});

console.log('Paket Belajar + Sesi 2');
test('quest Sesi 2 mencakup konsep yang dijanjikan', () => {
  const concepts = QUESTS.slice(8).map(q => q.concept).join(' | ');
  ['DISTINCT', 'LIKE', 'IS NULL', 'HAVING', 'LEFT JOIN', 'CASE', 'CTE'].forEach(c =>
    assert.ok(concepts.includes(c), 'konsep ' + c + ' hilang dari Sesi 2'));
});
test('quest terakhir Sesi 2 menunjuk Dimas dan peta yang hilang', () => {
  const r = runSql(QUESTS[15].key);
  assert.deepStrictEqual(r.rows, [['Dimas Prawira', 'Peta Pelabuhan Kuno', 3]]);
});
test('LEFT JOIN Sesi 2 mempertahankan semua artefak', () => {
  const r = runSql(QUESTS[12].key);
  assert.strictEqual(r.rows.length, 8);
  assert.ok(r.rows.some(row => row[1] === null));
});
const SCHEMA = evalLiteral(/const SCHEMA=(\{[\s\S]*?\n\});/, 'SCHEMA');
const TABLES = evalLiteral(/const TABLES=(\[[^\]]*\]);/, 'TABLES');
const belajarSlice = js.slice(js.indexOf('const SQL_KEYWORDS'), js.indexOf('const GLOSSARY'))
  + js.slice(js.indexOf('function autocompleteSuggestions'), js.indexOf('function syncSqlEditor'));
const belajar = new Function('TABLES', 'SCHEMA', 'esc',
  belajarSlice + ';return { highlightSql, explainSqlError, autocompleteSuggestions, didYouMean };')(
  TABLES, SCHEMA, s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])));
test('highlight SQL mewarnai kata kunci, tabel, dan teks', () => {
  const out = belajar.highlightSql("SELECT name FROM artifacts WHERE name LIKE '%Kris%'");
  assert.ok(out.includes('tok-kw'));
  assert.ok(out.includes('tok-tbl'));
  assert.ok(out.includes('tok-str'));
});
test('error tabel salah berbahasa Inggris dengan saran', () => {
  const msg = belajar.explainSqlError('no such table: victim');
  assert.ok(msg.includes('does not exist'));
  assert.ok(msg.includes('Did you mean'));
  assert.ok(msg.includes('victims'));
});
test('error kolom salah berbahasa Inggris dengan saran', () => {
  const msg = belajar.explainSqlError('no such column: nme');
  assert.ok(msg.includes('Column'));
  assert.ok(msg.includes('name'));
});
test('error sintaks dan agregat dijelaskan dalam bahasa Inggris', () => {
  assert.ok(belajar.explainSqlError('near "FORM": syntax error').includes('Syntax error'));
  assert.ok(belajar.explainSqlError('misuse of aggregate: COUNT()').includes('HAVING'));
});
test('autocomplete menyarankan kata kunci, tabel, dan kolom', () => {
  assert.ok(belajar.autocompleteSuggestions('SEL', 'SEL').some(x => x.value === 'SELECT'));
  assert.ok(belajar.autocompleteSuggestions('art', 'SELECT * FROM art').some(x => x.value === 'artifacts'));
  assert.ok(belajar.autocompleteSuggestions('na', 'SELECT a.na FROM artifacts a').some(x => x.value === 'name'));
});
test('status riwayat dan sandbox tersanitasi', () => {
  const clean = sanitizeState({
    sandboxDraft: 'SELECT * FROM loans;',
    queryHistory: [
      { sql: 'SELECT 1', at: 1, source: 'Quest 9', status: 'benar' },
      { sql: 42 }, 'rusak',
    ],
  });
  assert.strictEqual(clean.sandboxDraft, 'SELECT * FROM loans;');
  assert.strictEqual(clean.queryHistory.length, 1);
  assert.strictEqual(clean.queryHistory[0].source, 'Quest 9');
});
test('antarmuka belajar lengkap', () => {
  ['donePaperSub', 'doneHeadline', 'doneByline',
   'sqlHighlight', 'sqlComplete', 'btnHistory', 'vSandbox', 'sandboxSql',
   'sandboxHighlight', 'sandboxComplete', 'btnSandboxRun', 'mGlossary', 'glossarySearch',
   'glossaryBody', 'mHistory', 'historyBody', 'doneRecap', 'landingTopLead', 'btnLandingLead']
    .forEach(id => assert.ok(html.includes('id="' + id + '"'), id + ' hilang dari index.html'));
  ['btnQuestNotes'].forEach(id =>
    assert.ok(html.includes('id="' + id + '"'), id + ' hilang dari quest'));
  assert.ok(!html.includes('data-act="sandbox"') && !html.includes('data-act="glossary"'),
    'latihan bebas/glosarium tidak boleh lagi di arsip');
  ['function highlightSql', 'function explainSqlError', 'function autocompleteSuggestions',
   'function setupSqlEditor', 'function recordHistory', 'function openGlossary',
   'function recapForConcept', 'function runSandbox', 'function openNews2', 'Kasus Peta yang Hilang di Museum',
   'QUEST_HEADLINES', 'EDISI QUEST', 'Nama di Balik Peta yang Hilang Terungkap']
    .forEach(text => assert.ok(js.includes(text), text + ' hilang dari script.js'));
  assert.ok(css.includes('.sql-highlight'));
  assert.ok(css.includes('.sql-complete'));
  assert.ok(css.includes('.glossary-item'));
});

console.log('Paket Online/PWA');
const readFile = rel => fs.readFileSync(path.join(root, rel), 'utf8');
test('manifest PWA valid dan bisa dipasang', () => {
  const manifest = JSON.parse(readFile('manifest.webmanifest'));
  assert.strictEqual(manifest.short_name, 'DeadQuery');
  assert.strictEqual(manifest.display, 'standalone');
  assert.strictEqual(manifest.lang, 'id');
  assert.ok(manifest.icons.some(i => i.sizes === '192x192'));
  assert.ok(manifest.icons.some(i => i.sizes === '512x512' && i.purpose === 'maskable'));
  assert.ok(html.includes('rel="manifest"'));
});
test('ikon PWA adalah PNG dengan ukuran benar', () => {
  [['icons/icon-192.png', 192], ['icons/icon-512.png', 512],
   ['icons/icon-maskable-512.png', 512], ['icons/apple-touch-icon.png', 180]].forEach(([rel, size]) => {
    const buf = fs.readFileSync(path.join(root, rel));
    assert.strictEqual(buf.toString('ascii', 1, 4), 'PNG', rel + ' bukan PNG');
    assert.strictEqual(buf.readUInt32BE(16), size, rel + ' lebar salah');
    assert.strictEqual(buf.readUInt32BE(20), size, rel + ' tinggi salah');
  });
});
test('service worker menyimpan app shell dan melewati API Supabase', () => {
  const sw = readFile('sw.js');
  ['deadquery-v63', './index.html', './style.css', './script.js', 'manifest.webmanifest',
   'supabase.co', "req.mode === 'navigate'", 'skipWaiting', 'clients.claim']
    .forEach(text => assert.ok(sw.includes(text), text + ' hilang dari sw.js'));
  assert.ok(js.includes("navigator.serviceWorker.register('sw.js')"));
  assert.ok(js.includes('beforeinstallprompt'));
});
test('skema Supabase memakai RLS dan memisahkan skor publik dari progres privat', () => {
  const schema = readFile('supabase/schema.sql');
  ['create table if not exists public.profiles',
   'create table if not exists public.progress',
   'create table if not exists public.scores',
   'enable row level security',
   'auth.uid() = user_id',
   'scores_select_public',
   'on delete cascade']
    .forEach(text => assert.ok(schema.includes(text), text + ' hilang dari schema.sql'));
  assert.ok(!schema.toLowerCase().includes('service_role'));
});
test('panduan setup online tersedia', () => {
  const guide = readFile('README-online.md');
  ['Supabase', 'schema.sql', 'publishable key', 'sb_publishable_', 'secret key', 'HTTPS', 'Pasang aplikasi']
    .forEach(text => assert.ok(guide.includes(text), text + ' hilang dari README-online.md'));
});
test('profil detektif tersanitasi', () => {
  const clean = sanitizeState({ profile: { name: 'Detektif Escape', badge: 'SQL' }, autoSync: false });
  assert.deepStrictEqual(clean.profile, { name: 'Detektif Escape', badge: 'SQL' });
  assert.strictEqual(clean.autoSync, false);
  const invalid = sanitizeState({ profile: { name: 42, badge: 'HACK' } });
  assert.deepStrictEqual(invalid.profile, { name: '', badge: 'Q' });
});
test('antarmuka online lengkap', () => {
  ['rolePill', 'btnSoundTest', 'mOnline', 'profileName', 'btnProfileSave',
   'btnNavSignOut', 'profileStats', 'profileAchievements']
    .forEach(id => assert.ok(html.includes('id="' + id + '"'), id + ' hilang dari index.html'));
  ['function openOnline', 'function saveProfile', 'function authRequest',
   'function syncUp', 'function syncDown', 'function scheduleAutoSync',
   'async function openLead', 'function installApp', '/rest/v1/scores', '/auth/v1/token']
    .forEach(text => assert.ok(js.includes(text), text + ' hilang dari script.js'));
});

test('konfigurasi deploy Vercel siap', () => {
  const vercel = JSON.parse(readFile('vercel.json'));
  const sources = vercel.headers.map(h => h.source);
  assert.ok(sources.includes('/sw.js'));
  assert.ok(sources.includes('/manifest.webmanifest'));
  const ignore = readFile('.vercelignore');
  assert.ok(ignore.includes('tests'));
  assert.ok(readFile('README-online.md').includes('Framework Preset: Other'));
});

test('konfigurasi publik dan pemulihan kata sandi siap', () => {
  const config = readFile('config.js');
  assert.ok(config.includes('DEADQUERY_SUPABASE'));
  assert.ok(config.includes('publishableKey'));
  assert.ok(!config.includes('service_role key di file ini') === false);
  assert.ok(html.includes('src="config.js"'));
  ['btnLoginGoogle', 'btnLoginRecover', 'resetPasswordBox', 'newPassword', 'btnResetPassword']
    .forEach(id => assert.ok(html.includes('id="' + id + '"'), id + ' hilang dari index.html'));
  ['function defaultOnlineConfig', 'function recoverPassword', 'function resetPassword',
   'function handleRecoveryHash', 'function signInWithGoogle', 'provider=google', '/auth/v1/recover']
    .forEach(text => assert.ok(js.includes(text), text + ' hilang dari script.js'));
  assert.ok(readFile('sw.js').includes('./config.js'));
});

test('publishable key Supabase tidak dikirim sebagai Bearer JWT', () => {
  assert.ok(js.includes('c.publishableKey||c.anonKey'));
  assert.ok(js.includes("if(bearer)headers['Authorization']='Bearer '+bearer;"));
  assert.ok(!js.includes("'Authorization':'Bearer '+((onlineSession"));
  assert.ok(!html.includes('sb_publishable_...'), 'konfigurasi server tidak boleh tampil di profil');
});


test('killer mingguan siap dan tombol Google landing dihapus', () => {
  ['killerPanel', 'btnLoginGoogle']
    .forEach(id => assert.ok(html.includes('id="' + id + '"'), id + ' hilang dari index.html'));
  assert.ok(html.includes('Killer Mingguan'), 'panel Killer Mingguan hilang dari index.html');
  ['function signInWithGoogle', 'function renderLandingAuth', 'function refreshWeeklyKiller',
   'function respondWeeklyKiller', 'function stealWeeklyPoints', 'function startPresenceHeartbeat',
   'my_killer_status', 'respond_killer_invite', 'steal_points', 'active_players',
   'player_presence', 'points_adjustment', 'effective_points',
   '20.00–05.00 WITA', 'Curi 10 poin', 'Terima undangan killer']
    .forEach(text => assert.ok(js.includes(text), text + ' hilang dari script.js'));
  assert.ok(!html.includes('btnLandingGoogle'), 'tombol Google duplikat di landing harus dihapus');
  assert.ok(js.includes('scorePayload(adjustment||0)'), 'syncUp belum mempertahankan points_adjustment');
  const killer = readFile('supabase/schema-killer.sql');
  ['points_adjustment', 'player_presence', 'killer_weeks', 'killer_steals',
   'draw_weekly_killer', 'my_killer_status', 'respond_killer_invite',
   'steal_points', 'active_players', 'Asia/Makassar',
   "extract(hour from (now() at time zone 'Asia/Makassar')) >= 20",
   "extract(hour from (now() at time zone 'Asia/Makassar')) < 5",
   'security definer', 'enable row level security',
   'revoke execute on function public.draw_weekly_killer() from public, anon, authenticated',
   'grant execute on function public.draw_weekly_killer() to service_role',
   'unique (week_start, killer_id, victim_id, stolen_on)',
   "interval '10 minutes'", 'least(10, v_victim_effective)']
    .forEach(text => assert.ok(killer.includes(text), text + ' hilang dari schema-killer.sql'));
  assert.ok(!/create policy[^;]*killer_weeks/i.test(killer), 'killer_weeks tidak boleh punya policy publik');
  assert.ok(!/create policy[^;]*killer_steals/i.test(killer), 'killer_steals tidak boleh punya policy publik');
  const guide = readFile('README-online.md');
  ['Killer Mingguan', 'schema-killer.sql', 'draw_weekly_killer', '20.00–05.00 WITA']
    .forEach(text => assert.ok(guide.includes(text), text + ' hilang dari README-online.md'));
});


test('pemain wajib login sebelum main', () => {
  assert.ok(js.includes('Pemain wajib login dulu'));
  assert.ok(js.includes("onlineConfigured()&&!onlineUser()"));
  assert.ok(html.includes('Masuk dengan akun Google atau email untuk mulai bermain'));
});


test('halaman login email dan Google', () => {
  ['vLogin','btnLoginGoogle','loginEmail','loginPassword','btnLoginSignIn','btnLoginSignUp','btnLoginRecover']
    .forEach(id => assert.ok(html.includes('id="' + id + '"'), id + ' hilang'));
  assert.ok(js.includes("showView('login')"));
  assert.ok(js.includes("authRequest('signin','login')"));
  assert.ok(html.includes('undangan killer dikirim ke email akun ini'));
});


test('tema killer aktif dan halaman login CCTV', () => {
  // overlay seluruh web + header CCTV
  ['killerFx','killerClock'].forEach(id => assert.ok(html.includes('id="' + id + '"'), id + ' hilang'));
  ['CAM-02','PINTU MASUK','JANGAN MENOLEH','GARIS POLISI','REC'].forEach(text => assert.ok(html.includes(text), text + ' hilang'));
  assert.ok(css.includes('body.killer-active #killerFx'));
  assert.ok(css.includes('pointer-events:none'), 'overlay killer harus pointer-events none');
  assert.ok(css.includes('prefers-reduced-motion'));
  assert.ok(css.includes('body.killer-calm'));
  // JS: class dari jendela 20.00-05.00 WITA, dicek berkala
  assert.ok(js.includes("classList.toggle('killer-active',inWindow(now))"));
  assert.ok(js.includes('setInterval(renderKillerTheme,30000)'));
  assert.ok(js.includes('h>=20||h<5'), 'jendela killer 20.00-05.00 berubah');
  // halaman login dua kolom ala referensi, id lama dipertahankan
  ['btnLoginGoogle','loginEmail','loginPassword','btnLoginSignIn','btnLoginSignUp','btnLoginRecover','btnLoginBack','loginStatus']
    .forEach(id => assert.ok(html.includes('id="' + id + '"'), id + ' hilang dari halaman login'));
  ['AKSES DETEKTIF','Masuk sebagai Detektif','Ia sedang berburu.','JAM PEMBUNUH','20.00&ndash;05.00 WITA','Ke beranda','login-grid','login-card','police-tape']
    .forEach(text => assert.ok(html.includes(text), text + ' hilang dari halaman login'));
  assert.ok(!html.includes('Crimson') && !html.includes('Unismuh') && !html.includes('SSO'), 'merek referensi tidak boleh ikut');
  assert.ok(css.includes('.login-grid') && css.includes('#btnLoginGoogle'));
  const sw = readFile('sw.js');
  assert.ok(sw.includes('deadquery-v63'), 'versi cache sw.js belum naik');
});


test('kebijakan privasi untuk Google OAuth', () => {
  const privacy = readFile('privacy.html');
  ['Kebijakan Privasi','masuk dengan Google','Supabase','Vercel','Killer Mingguan','penghapusan data']
    .forEach(text => assert.ok(privacy.includes(text), text + ' hilang dari privacy.html'));
  assert.ok(html.includes('href="privacy.html"'), 'tautan privasi hilang dari footer');
  assert.ok(readFile('sw.js').includes("'./privacy.html'"), 'privacy.html belum masuk app shell');
});


test('pengaturan dan mode uji coba khusus admin', () => {
  assert.ok(html.includes('id="btnSet" type="button" hidden'), 'tombol pengaturan harus tersembunyi sebelum admin terverifikasi');
  assert.ok(html.includes('Pengaturan Admin'));
  assert.ok(!html.includes('btnWarnCalm'), 'player tidak boleh mematikan jumpscare/suara dari peringatan awal');
  assert.ok(js.includes("supabaseFetch('/rest/v1/rpc/is_admin'"));
  assert.ok(js.includes("'/rest/v1/app_settings?select=enabled,sound,scare&id=eq.1'"));
  assert.ok(js.includes('if(!IS_ADMIN){S.test=false;syncSettings();return;}'), 'mode uji coba harus ditolak untuk non-admin');
  assert.ok(js.includes("$('lockOff').hidden=!IS_ADMIN"));
  const admin = readFile('supabase/schema-admin.sql');
  ['admin_emails','app_settings','public.is_admin()','app_settings_update_admin','revoke all on public.admin_emails']
    .forEach(text => assert.ok(admin.includes(text), text + ' hilang dari schema-admin.sql'));
  assert.ok(readFile('README-online.md').includes('Pengaturan khusus admin'));
  assert.ok(html.includes('id="avatarBtn"') && html.includes('id="btnNavSignOut"') && html.includes('Keluar'), 'profil bulat/tombol Keluar hilang');
  assert.ok(!html.includes('id="btnLogout"'), 'tombol keluar tidak boleh lagi di header');
  assert.ok(js.includes("closeModals();showView('login');"), 'Keluar harus langsung ke halaman login');
});


test('ruang investigasi ringkas, login minimalis, lonceng dan jumpscare', () => {
  ['rolePill', 'btnSoundTest', 'vAchievement', 'vBestiary']
    .forEach(id => assert.ok(html.includes('id="' + id + '"'), id + ' hilang'));
  assert.ok(html.includes('id="btnLoginRecover" type="button" hidden'), 'lupa sandi harus sembunyi sebelum sandi salah');
  assert.ok(js.includes("$('btnLoginRecover').hidden=false"), 'lupa sandi harus muncul saat sandi salah');
  ['Total poin', 'Quest selesai', 'Nilai', 'Peringkat', 'function bell', "bell('correct')", "bell('wrong')",
   '[50,75,100]', 'function renderRoleStatus', 'function openBestiary', 'quest-chips', 'landingTopLead', 'renderLandingTopLead']
    .forEach(text => assert.ok(js.includes(text), text + ' hilang'));
  assert.ok(css.includes('grid-template-columns:repeat(5,minmax(0,1fr))'), 'arsip harus satu baris lima tombol');
  assert.ok(css.includes('#btnLoginGoogle{padding:11px 14px'), 'tombol login belum minimalis');
});


test('username wajib dan leaderboard polaroid', () => {
  ['mUsername', 'usernameInput', 'btnUsernameSave', 'avatarBtn', 'profileAvatar', 'btnLeadRefresh']
    .forEach(id => assert.ok(html.includes('id="' + id + '"'), id + ' hilang'));
  assert.ok(!html.includes('brandSub'), 'teks Kamu/email di header harus dihapus');
  ['function validUsername', 'function ensureUsername', 'function claimUsername', 'claim_username',
   'Tiga detektif teratas', 'Skor komposit', 'data-lead-filter', 'leadSearch', 'polaroid']
    .forEach(text => assert.ok(js.includes(text) || css.includes(text), text + ' hilang'));
  const usernameSql = readFile('supabase/schema-username.sql');
  assert.ok(usernameSql.includes('profiles_username_unique_idx'));
  assert.ok(usernameSql.includes('public.claim_username'));
});


test('notifikasi custom, intro per quest, halaman penuh, profil ringkas', () => {
  ['vLead', 'vAchievement', 'vBestiary', 'vCert', 'mConfirm', 'mIntro2', 'profileStats']
    .forEach(id => assert.ok(html.includes('id="' + id + '"'), id + ' hilang'));
  assert.ok(!js.includes('window.confirm'), 'konfirmasi browser kaku masih dipakai');
  assert.ok(js.includes('function askConfirm'));
  assert.ok(js.includes("if(!S.briefSeen[id])"));
  assert.ok(js.includes("openBrief(id)"));
  assert.ok(!html.includes('id="btnExit"'), 'tombol Beranda harus dihapus');
  assert.ok(!html.includes('Server online (Supabase)'));
  assert.ok(!html.includes('Lencana profil'));
  assert.ok(html.includes('Ke beranda'));
  assert.ok(css.includes('.badges.showcase'));
  assert.ok(css.includes('.confirm-box'));
});


test('sesi malam bersih dan dasbor bawah alur belajar peringkat', () => {
  assert.ok(css.includes('.kfx-scan,.kfx-scrawl,.kfx-eyes{display:block!important}'));
  assert.ok(html.includes('id="killerFxBack"'));
  assert.ok(css.includes('body.killer-active #killerFxBack{display:block;position:fixed;inset:0;z-index:1'));
  assert.ok(css.includes('body.killer-active .wrap{position:relative;z-index:2}'));
  assert.ok(css.includes('body.killer-active #killerFx{display:block;position:fixed;inset:0;z-index:40'));
  assert.ok(css.includes('body.killer-active table'));
  assert.ok(html.includes('Dari petunjuk menjadi pemahaman.'));
  assert.ok(html.includes('Peringkat teratas'));
  assert.ok(html.includes('id="sessions"'), 'Ruang investigasi harus tetap seperti semula');
  assert.ok(html.includes('id="landingTopLead"'));
  assert.ok(js.includes('renderKillerTheme();\nsetInterval(renderKillerTheme,1000);'));
  assert.ok(!js.includes("querySelector('.lcase')"), 'selector lama beranda membuat tombol mati');
});


test('semua tombol statis punya elemen dan handler aman', () => {
  const htmlIds = new Set([...html.matchAll(/id="([^"]+)"/g)].map(m => m[1]));
  const listeners = [...js.matchAll(/\$\('([^']+)'\)\??\.addEventListener/g)].map(m => m[1]);
  listeners.forEach(id => assert.ok(htmlIds.has(id), 'handler untuk elemen hilang: ' + id));
  assert.ok(!js.includes('.lcase'), 'selector Beranda lama masih ada');
});


test('admin bisa main tetapi tidak tampil di leaderboard', () => {
  const sql = readFile('supabase/schema-admin-leaderboard.sql');
  assert.ok(js.includes('Admin tetap bisa bermain dan cloud save, tetapi tidak ikut leaderboard'));
  assert.ok(sql.includes('delete from public.scores'));
  assert.ok(sql.includes('not public.is_admin_user(user_id)'));
  assert.ok(sql.includes('scores_guard_admin'));
});


test('notifikasi progres cloud dihapus dan memilih progres terbesar otomatis', () => {
  assert.ok(!js.includes('Progres cloud ditemukan'));
  assert.ok(js.includes('const cloudBetter='));
});


test('tombol kembali browser mengikuti halaman dan teks Ke beranda abu-abu', () => {
  assert.ok(html.includes('>Ke beranda</button>'));
  assert.ok(js.includes('history.pushState({deadqueryView:v}'));
  assert.ok(js.includes("window.addEventListener('popstate'"));
  assert.ok(css.includes('.login-back{color:#9a958f!important;text-decoration:none!important}'));
  assert.ok(readFile('sw.js').includes('ownAsset ? network'));
});

test('peringkat teratas beranda memakai data leaderboard online', () => {
  assert.ok(js.includes('if(Array.isArray(r))rows=r;'), 'hasil supabaseFetch harus dipakai sebagai data JSON');
  assert.ok(!js.includes('if(r.ok)rows=await r.json();'), 'supabaseFetch bukan Response, jangan panggil r.json()');
  assert.ok(js.includes('composite:leadComposite(r)'), 'urutan beranda harus sama dengan leaderboard penuh');
});


test('berkas investigasi quest bergaya rekaman CCTV', () => {
  ['mBrief', 'briefBody', 'briefGo'].forEach(id => assert.ok(html.includes('id="' + id + '"'), id + ' hilang'));
  assert.ok(js.includes('function openBrief'));
  assert.ok(js.includes('CAM 02 · PUTAR ULANG'));
  assert.ok(css.includes('.brief-paper'));
});


test('ruang pengerjaan quest sidebar editor hasil', () => {
  ['qside', 'qtoolbar', 'qtabs', 'qeditor-card'].forEach(c => assert.ok(html.includes(c), c + ' hilang'));
  assert.ok(css.includes('#vQuest .qwork'));
  assert.ok(js.includes('▶ Jalankan query'));
});


test('arsip bestiari prestasi sertifikat dan keluar navbar', () => {
  assert.ok(html.includes('id="btnNavSignOut"'));
  assert.ok(js.includes('ERROR_BEASTS'));
  assert.ok(js.includes('Sertifikat Belum Terbuka'));
  assert.ok(css.includes('.cert-locked'));
});


test('filter prestasi berfungsi dan arsip tidak bypass login', () => {
  assert.ok(html.includes('data-badge-filter="quest"'));
  assert.ok(js.includes('window.__badgeFilter'));
  assert.ok(js.includes("if(onlineConfigured()&&!onlineUser())showView('login')"));
});


test('tombol sinkron pasang main ulang di profil dihapus', () => {
  ['btnReplay'].forEach(id => assert.ok(!html.includes('id="' + id + '"'), id + ' masih ada'));
});


test('tema warna cahaya merah dan garis tipis', () => {
  assert.ok(css.includes('radial-gradient(760px 520px at 88% -8%'));
  assert.ok(css.includes('rgba(255,92,104,.20)'));
});


test('REC berkas investigasi glitch layar rusak', () => {
  assert.ok(css.includes('@keyframes briefRecGlitch'));
  assert.ok(css.includes('@keyframes briefRecBlink'));
});


test('sidebar quest sticky tidak ikut scroll query', () => {
  assert.ok(css.includes('#vQuest .qside{\n  position:sticky!important;'));
  assert.ok(css.includes('height:calc(100vh - 28px)!important'));
});


test('autocomplete SQL dekat kursor dan selalu muncul saat mengetik', () => {
  assert.ok(js.includes('box.style.left='));
  assert.ok(js.includes('box.style.top='));
  assert.ok(js.includes("ta.addEventListener('focus',show)"));
  assert.ok(css.includes('.sql-complete{width:min(330px,92vw)'));
});


test('autocomplete dan editor seperti referensi', () => {
  assert.ok(js.includes('complete-icon'));
  assert.ok(js.includes('sql-gutter'));
  assert.ok(css.includes('#0e4f7a'));
});

test('autocomplete tidak keluar editor dan query panjang tidak membungkus', () => {
  assert.ok(js.includes('Math.min(430,ta.clientWidth)'));
  assert.ok(js.includes("ta.wrap='off'"));
  assert.ok(js.includes('TABLE_DESCRIPTIONS'));
  assert.ok(css.includes('.sql-editor textarea{white-space:pre;overflow-x:auto}'));
});


test('autocomplete sempit seperti referensi kolom', () => {
  assert.ok(js.includes('complete-type'));
  assert.ok(js.includes('Math.min(430,ta.clientWidth)'));
  assert.ok(css.includes('width:min(430px,92vw)'));
});


test('ruang quest seperti referensi paste cut nonaktif', () => {
  assert.ok(html.includes('Paste &amp; cut dinonaktifkan'));
  assert.ok(js.includes("['paste','cut','drop']"));
  assert.ok(css.includes('font-size:12px!important'));
});


test('tombol glosarium latihan bebas atas dihapus', () => {
  assert.ok(!html.includes('id="btnGlossary"'));
  assert.ok(!html.includes('id="btnQuestSandbox"'));
  assert.ok(css.includes('#vQuest .editnote{width:fit-content'));
});


test('preview editor full kanan autocomplete kecil', () => {
  assert.ok(css.includes('#vQuest{width:100vw'));
  assert.ok(css.includes('min-height:22px!important'));
  assert.ok(css.includes('#vQuest .editnote{width:100%!important'));
});


test('toolbar quest ramping run tidak menyatu dinding', () => {
  assert.ok(css.includes('#vQuest .qtab{padding:5px 14px!important'));
  assert.ok(css.includes('#vQuest #btnRun{min-height:34px!important'));
  assert.ok(css.includes('caret-color:#fff'));
});


test('warna sintaks editor seperti Supabase', () => {
  assert.ok(css.includes('.tok-kw{color:#ef3348!important'));
  assert.ok(css.includes('.tok-tbl{color:#ffffff!important'));
  assert.ok(css.includes('.tok-str{color:#f2c9a0!important'));
});


test('teks editor tidak dobel putih', () => {
  assert.ok(css.includes('-webkit-text-fill-color:transparent!important'));
});


test('zoom ruang investigasi responsif', () => {
  assert.ok(css.includes('grid-template-columns:minmax(260px,320px) minmax(0,1fr)'));
  assert.ok(css.includes('@media(max-width:900px)'));
});


test('tombol kembali di navbar peta hanya dasbor', () => {
  assert.ok(html.includes('id="navActions"'));
  assert.ok(!html.includes('id="qvMap"'));
  assert.ok(html.includes('id="tabMap"'));
  assert.ok(js.includes('function syncNavActions'));
  assert.ok(js.includes('button:not(#btnLeadRefresh)'));
  assert.ok(css.includes('.lead-head-actions{display:none!important}'));
});


test('navbar full garis isi center ramping', () => {
  assert.ok(css.includes('.top,.lnav{'));
  assert.ok(css.includes('calc((100vw - 1200px)/2)'));
  assert.ok(css.includes('min-height:56px'));
});


test('navbar beranda investigasi font dan garis sama', () => {
  assert.ok(css.includes('transform:translateX(-50%)!important'));
  assert.ok(css.includes('.brand h1,.lbrand .lname{font-family:var(--f-body)!important'));
});


test('logo Dead merah Query putih navbar quest full', () => {
  assert.ok(css.includes('body.quest-view .top'));
  assert.ok(css.includes('.brand h1{color:#ef3348!important}'));
  assert.ok(js.includes("classList.toggle('quest-view'"));
});


test('profil sidebar kanan', () => {
  assert.ok(css.includes('#mOnline{justify-content:flex-end!important'));
  assert.ok(css.includes('@keyframes profileSlide'));
});


test('profil toggle dan di atas navbar', () => {
  assert.ok(js.includes("if(!$('mOnline').hidden){closeModals();return;}"));
  assert.ok(css.includes('#mOnline{z-index:120!important}'));
});


test('login full satu layar', () => {
  assert.ok(css.includes('#vLogin{min-height:100svh'));
  assert.ok(css.includes('overflow:hidden'));
});


test('login tidak bisa scroll', () => {
  assert.ok(css.includes('body.login-view{overflow:hidden!important'));
  assert.ok(js.includes("classList.toggle('login-view'"));
});


test('jumpscare lebih sering bel saat kembali', () => {
  assert.ok(js.includes('scareLast<8000'));
  assert.ok(js.includes('function scaryAmbience'));
  assert.ok(js.includes("addEventListener('visibilitychange'"));
});


test('jumpscare salah tiga kali bel hanya login', () => {
  assert.ok(js.includes('__wrongStreak>=3'));
  assert.ok(js.includes("curView==='landing'||curView==='login'"));
});


test('suara seram random pemain login', () => {
  assert.ok(js.includes('function scheduleScaryRandom'));
  assert.ok(js.includes('45000+Math.random()*75000'));
});


test('tombol perbarui sejajar judul leaderboard', () => {
  assert.ok(css.includes('#vLead .lead-head-actions{margin-left:auto'));
});


test('keluar status suara hanya ruang investigasi', () => {
  assert.ok(css.includes('body:not(.home-view) #btnNavSignOut'));
  assert.ok(js.includes("classList.toggle('home-view'"));
});


test('perbarui tidak masuk navbar', () => {
  assert.ok(js.includes("button:not(#btnLeadRefresh)"));
});


test('tombol perbarui tampil', () => {
  assert.ok(css.includes('#btnLeadRefresh{display:inline-flex!important}'));
});


test('teks dobel luar kartu papan leaderboard dihapus', () => {
  assert.ok(css.includes('#vBoard .viewbar .crumb,#vLead .viewbar .crumb'));
});

console.log('\nSemua ' + passed + ' tes lulus.');

