import './globals.css';
import Header from './_components/Header';
import Footer from './_components/Footer';
import SiteScripts from './_components/SiteScripts';
import { BASE_URL } from './_lib/content';

// Data terstruktur global (SEO): identitas bisnis + situs, dibaca
// Google untuk memahami siapa Virel Studio dan layanan utamanya.
const jsonLdGlobal = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'ProfessionalService',
      '@id': `${BASE_URL}/#organisasi`,
      name: 'Virel Studio',
      url: `${BASE_URL}/`,
      logo: `${BASE_URL}/assets/maskot-lambai-512.png`,
      image: `${BASE_URL}/assets/maskot-lambai-512.png`,
      description:
        'Jasa pembuatan website, aplikasi, dan game untuk bisnis dan instansi, dari usaha kecil sampai perusahaan, yayasan, dan sekolah. Harga tertulis jelas sejak awal, proses transparan per milestone, garansi bug-fix 30 hari.',
      email: 'virelstudio.id@gmail.com',
      priceRange: 'Mulai dari Rp750.000',
      areaServed: { '@type': 'Country', name: 'Indonesia' },
      sameAs: ['https://www.instagram.com/virelstudio.id'],
      makesOffer: [
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Jasa Pembuatan Website' } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Jasa Pembuatan Aplikasi' } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Jasa Pembuatan Game' } },
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${BASE_URL}/#situs`,
      url: `${BASE_URL}/`,
      name: 'Virel Studio',
      inLanguage: 'id-ID',
      publisher: { '@id': `${BASE_URL}/#organisasi` },
    },
  ],
};

// Ikon situs memakai maskot Virel Studio versi melambai (transparan/vektor):
// favicon.svg + favicon.ico + PNG maskot di public/assets, theme-color #0A1F44.
export const metadata = {
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/assets/maskot-lambai-192.png', type: 'image/png', sizes: '192x192' },
      { url: '/assets/maskot-lambai-512.png', type: 'image/png', sizes: '512x512' },
    ],
    apple: '/assets/maskot-lambai-512.png',
  },
};

export const viewport = {
  themeColor: '#0A1F44',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        {/* Google Tag Manager (GTM-KD544DCG) — dipasang manual atas
            permintaan user 8 Des 2026, tepat setelah <head> di semua
            halaman lewat layout utama. */}
        <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-KD544DCG" />
        <script
          dangerouslySetInnerHTML={{
            __html:
              'window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag(\'js\', new Date());',
          }}
        />
        {/* Penanda JS aktif sebelum paint: animasi masuk & scroll-reveal di
            globals.css hanya berlaku di bawah html.js, jadi tanpa JS semua
            konten tetap terlihat. Pengaman rv-off: bila skrip utama gagal
            jalan dalam 3,5 detik, semua elemen reveal dipaksa tampil. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.documentElement.classList.add('js');window.__rv=setTimeout(function(){document.documentElement.classList.add('rv-off')},3500);",
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdGlobal) }}
        />
      </head>
      <body>
        {/* Google Tag Manager (noscript) — pasangan wajib tag di head,
            tepat setelah <body>. */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-KD544DCG"
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>
        <Header />
        {children}
        <Footer />
        <SiteScripts />
      </body>
    </html>
  );
}
