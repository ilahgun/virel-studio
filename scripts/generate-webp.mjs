// Konversi gambar artikel JPG -> WebP saat build.
//
// Repo hanya menyimpan satu file per gambar artikel
// (public/artikel/<slug>.jpg). Versi .webp dibuat di sini sebelum
// `next build` dan tidak masuk git (lihat .gitignore), supaya repo
// tidak menyimpan gambar dobel. Tampilan web memakai .webp, sedangkan
// og:image tetap .jpg asli (lihat app/_lib/gambar.js).
//
// Idempotent: file .webp yang lebih baru dari .jpg sumbernya dilewati.
// Gagal konversi = build berhenti dengan pesan jelas; JPG tidak pernah
// dihapus atau diubah script ini.
import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'public', 'artikel');
const KUALITAS = 80;

async function mtime(file) {
  try {
    return (await stat(file)).mtimeMs;
  } catch {
    return null;
  }
}

let dibuat = 0;
let dilewati = 0;
let totalJpg = 0;
let totalWebp = 0;

const files = (await readdir(dir)).filter((f) => /\.jpe?g$/i.test(f));
for (const file of files.sort()) {
  const src = path.join(dir, file);
  const dst = src.replace(/\.jpe?g$/i, '.webp');
  const [srcTime, dstTime] = await Promise.all([mtime(src), mtime(dst)]);
  if (dstTime !== null && srcTime !== null && dstTime >= srcTime) {
    dilewati += 1;
  } else {
    try {
      await sharp(src).webp({ quality: KUALITAS }).toFile(dst);
    } catch (err) {
      console.error(
        `[generate-webp] GAGAL mengonversi ${file}: ${err.message}\n` +
          'Build dihentikan agar situs tidak tayang dengan gambar WebP hilang. ' +
          'Periksa file JPG sumbernya, lalu jalankan build lagi.'
      );
      process.exit(1);
    }
    dibuat += 1;
  }
  totalJpg += (await stat(src)).size;
  totalWebp += (await stat(dst)).size;
}

const kb = (n) => `${(n / 1024).toFixed(0)} KB`;
console.log(
  `[generate-webp] ${files.length} gambar artikel: ${dibuat} dibuat, ${dilewati} dilewati (sudah mutakhir). ` +
    `Total JPG ${kb(totalJpg)} -> WebP ${kb(totalWebp)}.`
);
