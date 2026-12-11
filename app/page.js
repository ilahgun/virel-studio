import StaticMain from './_components/StaticMain';
import { readFragment, pageMetadata } from './_lib/content';

export const metadata = pageMetadata({
  title: 'Virel Studio | Jasa Pembuatan Website, Aplikasi & Game',
  description:
    'Virel Studio adalah jasa pembuatan website, aplikasi, dan game untuk bisnis dan instansi, dari usaha kecil sampai perusahaan, yayasan, dan sekolah. Harga tertulis jelas sejak awal, proses transparan per milestone, garansi bug-fix 30 hari. Konsultasi gratis via WhatsApp.',
  path: '/',
});

// Data terstruktur FAQ beranda: pertanyaan & jawaban diambil langsung
// dari fragmen halaman (sumber yang sama dengan yang dibaca pengunjung),
// jadi skema tidak pernah basi saat teks FAQ berubah.
function faqJsonLd(html) {
  const strip = (s) => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  const items = [...html.matchAll(/<details class="faq-item"[^>]*>([\s\S]*?)<\/details>/g)].map(
    (m) => {
      const q = m[1].match(/<summary>([\s\S]*?)<\/summary>/);
      const jawaban = m[1].replace(/<summary>[\s\S]*?<\/summary>/, '');
      return {
        '@type': 'Question',
        name: strip(q ? q[1] : ''),
        acceptedAnswer: { '@type': 'Answer', text: strip(jawaban) },
      };
    }
  );
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items,
  };
}

export default function Beranda() {
  const html = readFragment('pages/index.html');
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(html)) }}
      />
      <StaticMain html={html} />
    </>
  );
}
