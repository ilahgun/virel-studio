import StaticMain from '../_components/StaticMain';
import { readFragment, pageMetadata } from '../_lib/content';

export const metadata = pageMetadata({
  title: 'Kontak: Konsultasi Gratis Jasa Pembuatan Website, Aplikasi & Game | Virel Studio',
  description:
    'Hubungi Virel Studio untuk konsultasi gratis jasa pembuatan website, aplikasi, dan game. Isi form singkat dan ceritakan kebutuhanmu, kami bantu petakan paket yang paling masuk akal untukmu.',
  path: '/kontak',
});

export default function Kontak() {
  return <StaticMain html={readFragment('pages/kontak.html')} />;
}
