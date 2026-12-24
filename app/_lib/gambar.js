// Jalur gambar artikel untuk TAMPILAN web.
//
// Metadata artikel (content/artikel/index.json) menyimpan field gambar
// sebagai .jpg. File .jpg itu yang dipakai og:image dan JSON-LD agar
// preview share di WhatsApp/Facebook aman. Untuk gambar yang tampil di
// halaman, pakai versi .webp hasil scripts/generate-webp.mjs saat
// build (lebih ringan, tidak disimpan di repo).
//
// Fallback: nilai kosong dikembalikan apa adanya, dan ekstensi selain
// .jpg/.jpeg tidak diubah.
export function gambarWebp(gambar) {
  if (!gambar) return gambar;
  return gambar.replace(/\.jpe?g$/i, '.webp');
}
