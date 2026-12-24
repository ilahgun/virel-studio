// Render daftar blog dengan pagination statis: 6 kartu per halaman.
// Halaman 1 di /blog, halaman lanjutan di /blog/2, /blog/3, dst.
import { readFragment, escapeHtml } from './content';
import { semuaArtikel } from './artikel';
import { gambarWebp } from './gambar';

export const PER_HALAMAN = 6;
export const jumlahHalaman = Math.ceil(semuaArtikel.length / PER_HALAMAN);

export function urlHalaman(n) {
  return n === 1 ? '/blog' : `/blog/${n}`;
}

// Kartu artikel dari content/artikel/index.json (terbaru di atas).
// Setiap kartu membawa lencana kategori + chip tag temanya; chip tag
// adalah tombol yang mengisi kolom pencarian blog (lihat SiteScripts).
function kartu(a) {
  // Thumbnail featured image; alt wajib = kata kunci utama artikel.
  const thumb = a.gambar
    ? `<a href="/artikel/${escapeHtml(a.slug)}"><img class="blog-thumb" src="${escapeHtml(gambarWebp(a.gambar))}" alt="${escapeHtml(a.kataKunci)}" loading="lazy"></a>\n          `
    : '';
  const tags = (a.tags || [])
    .slice(0, 3)
    .map(
      (t) =>
        `<button type="button" class="tag-chip" data-tag="${escapeHtml(t)}">#${escapeHtml(t)}</button>`
    )
    .join(' ');
  return `<article class="card blog-card">
          ${thumb}<div class="card-top"><span class="cat-badge">${escapeHtml(a.kategori)}</span><span class="meta">${escapeHtml(a.tanggal)}</span></div>
          <h3><a href="/artikel/${escapeHtml(a.slug)}">${escapeHtml(a.judul)}</a></h3>
          <p>${escapeHtml(a.ringkasan)}</p>
          ${tags ? `<div class="tag-row">${tags}</div>\n          ` : ''}<a class="btn btn-outline-dark" href="/artikel/${escapeHtml(a.slug)}">Baca Artikel</a>
        </article>`;
}

// Urutan chip kategori di toolbar (taksonomi tetap blog).
const URUTAN_KATEGORI = [
  'Dasar & Biaya',
  'Website untuk Bisnis',
  'SEO & Pemasaran',
  'Jualan & Konversi',
  'Aplikasi & Game',
  'Teknis & Perawatan',
];

// Toolbar blog: kolom pencarian + chip filter kategori (dengan jumlah
// artikel per kategori) + baris hitungan hasil. Logika filternya hidup
// di SiteScripts; tanpa JavaScript toolbar ini tidak ditampilkan
// (kelas blog-tools hanya aktif di bawah html.js).
function toolbar() {
  const hitung = new Map();
  for (const a of semuaArtikel)
    hitung.set(a.kategori, (hitung.get(a.kategori) || 0) + 1);
  const kats = [
    ...URUTAN_KATEGORI.filter((k) => hitung.has(k)),
    ...[...hitung.keys()].filter((k) => !URUTAN_KATEGORI.includes(k)),
  ];
  const chips = kats
    .map(
      (k) =>
        `<button type="button" class="cat-chip" data-kat="${escapeHtml(k)}">${escapeHtml(k)} <span class="cat-count">${hitung.get(k)}</span></button>`
    )
    .join('\n        ');
  return `<div class="blog-tools">
        <div class="blog-search">
          <input type="search" id="blogSearch" placeholder="Cari artikel, topik, atau tag..." aria-label="Cari artikel blog" autocomplete="off">
        </div>
        <div class="blog-cats" role="group" aria-label="Filter kategori artikel">
        <button type="button" class="cat-chip active" data-kat="semua">Semua <span class="cat-count">${semuaArtikel.length}</span></button>
        ${chips}
        </div>
        <p class="blog-count" id="blogCount" hidden></p>
      </div>
`;
}

// Katalog ringkas seluruh artikel untuk pencarian/filter client-side
// (pencarian menjangkau semua halaman pagination, bukan cuma yang tampil).
function katalogJson() {
  const data = semuaArtikel.map((a) => ({
    slug: a.slug,
    judul: a.judul,
    tanggal: a.tanggal,
    kategori: a.kategori,
    tags: a.tags || [],
    ringkasan: a.ringkasan,
    kataKunci: a.kataKunci,
    // Katalog ini hanya untuk kartu hasil pencarian di browser,
    // jadi gambarnya versi WebP tampilan (og:image tetap JPG).
    gambar: a.gambar ? gambarWebp(a.gambar) : null,
  }));
  return `<script type="application/json" id="blogData">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>\n      `;
}

// Jendela nomor halaman: maksimal 5 nomor. Bila halaman banyak, tampilkan
// halaman pertama, terakhir, dan sekitar halaman aktif, sisanya elipsis,
// supaya baris pagination (nomor + panah) muat selebar kartu di HP.
function daftarNomor(aktif) {
  if (jumlahHalaman <= 5)
    return Array.from({ length: jumlahHalaman }, (_, i) => i + 1);
  const set = new Set([1, jumlahHalaman, aktif - 1, aktif, aktif + 1]);
  const list = [...set]
    .filter((n) => n >= 1 && n <= jumlahHalaman)
    .sort((a, b) => a - b);
  const out = [];
  let prev = 0;
  for (const n of list) {
    if (prev && n - prev > 1) out.push('…');
    out.push(n);
    prev = n;
  }
  return out;
}

function navigasi(aktif) {
  if (jumlahHalaman <= 1) return '';
  const nomor = daftarNomor(aktif)
    .map((n) =>
      n === '…'
        ? `<span class="page-ellipsis" aria-hidden="true">…</span>`
        : n === aktif
          ? `<span class="page-num active" aria-current="page">${n}</span>`
          : `<a class="page-num" href="${urlHalaman(n)}">${n}</a>`
    )
    .join('\n        ');
  const sebelum =
    aktif > 1
      ? `<a class="btn btn-outline-dark page-prev" href="${urlHalaman(aktif - 1)}" aria-label="Halaman sebelumnya"><span class="page-nav-label">← Sebelumnya</span></a>`
      : `<span class="btn btn-outline-dark page-prev is-disabled" aria-disabled="true"><span class="page-nav-label">← Sebelumnya</span></span>`;
  const berikut =
    aktif < jumlahHalaman
      ? `<a class="btn btn-outline-dark page-next" href="${urlHalaman(aktif + 1)}" aria-label="Halaman berikutnya"><span class="page-nav-label">Berikutnya →</span></a>`
      : `<span class="btn btn-outline-dark page-next is-disabled" aria-disabled="true"><span class="page-nav-label">Berikutnya →</span></span>`;
  return `<nav class="pagination" aria-label="Halaman blog">
        ${sebelum}
        ${nomor}
        ${berikut}
      </nav>

      `;
}

export function renderBlog(halaman) {
  const top = readFragment('pages/blog-top.html').replace(
    '<!-- BLOG_TOOLS -->',
    () => toolbar() + katalogJson()
  );
  const bottom = readFragment('pages/blog-bottom.html');
  const potong = semuaArtikel.slice(
    (halaman - 1) * PER_HALAMAN,
    halaman * PER_HALAMAN
  );
  // Navigasi disisipkan tepat sebelum kartu WhatsApp di blog-bottom.html.
  const bottomBernavigasi = bottom.replace(
    '<div class="card" style="margin-top:22px;">',
    (m) => navigasi(halaman) + m
  );
  return top + potong.map(kartu).join('\n        ') + '\n' + bottomBernavigasi;
}
