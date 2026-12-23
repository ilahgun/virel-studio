'use client';

// Perilaku interaktif bersama — port 1:1 dari legacy assets/js/main.js:
// menu mobile, penanda menu aktif, tahun hak cipta, form kontak -> WhatsApp.
// (Fallback fetch partials tidak diperlukan lagi: header/footer kini
// dirender sebagai komponen React di layout.)
// Tambahan 25 Nov 2026: scroll-reveal semua halaman + parallax kursor hero.
// Daftar pemilih reveal HARUS sama dengan blok INTERAKSI di globals.css.
import { useEffect } from 'react';

const WA_NUMBER = '6285169944574';

const REVEAL_SELECTOR =
  '.edu-service, .card, .step, .faq-item, .side-block, .edu-why-panel, ' +
  '.edu-cta-card, .edu-cta, .article-hero, .pagination, .promo-band, ' +
  '.table-wrap, .edu-sec-head, .blog-tools, h2.section-title, p.section-sub';

export default function SiteScripts() {
  useEffect(() => {
    /* --- Menu mobile (hamburger) --- */
    const toggle = document.getElementById('navToggle');
    const nav = document.getElementById('navLinks');
    const onToggle = () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    const onNavClick = (e) => {
      if (e.target.tagName === 'A') {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    };
    if (toggle && nav) {
      toggle.addEventListener('click', onToggle);
      nav.addEventListener('click', onNavClick);
    }

    /* --- Penanda menu aktif dari nama file --- */
    const file = (location.pathname.split('/').pop() || '').toLowerCase();
    let page = file.replace(/\.html$/, '') || 'index';
    if (page.indexOf('artikel-') === 0 || location.pathname.indexOf('/artikel/') === 0) page = 'blog';
    document.querySelectorAll('.nav-links a[data-page]').forEach((link) => {
      if (link.getAttribute('data-page') === page) link.classList.add('active');
    });

    /* --- Tahun hak cipta otomatis --- */
    const yearEl = document.getElementById('yearNow');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    /* --- Form kontak -> WhatsApp --- */
    const form = document.getElementById('contactForm');
    const onSubmit = (e) => {
      e.preventDefault();
      const nama = (document.getElementById('fNama').value || '').trim();
      const kebutuhan = document.getElementById('fKebutuhan').value || '';
      const pesan = (document.getElementById('fPesan').value || '').trim();
      const lines = ['Halo Virel Studio, saya mau konsultasi.'];
      if (nama) lines.push('Nama: ' + nama);
      if (kebutuhan) lines.push('Kebutuhan: ' + kebutuhan);
      if (pesan) lines.push('Pesan: ' + pesan);
      const url = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(lines.join('\n'));
      window.open(url, '_blank', 'noopener');
    };
    if (form) form.addEventListener('submit', onSubmit);

    return () => {
      if (toggle && nav) {
        toggle.removeEventListener('click', onToggle);
        nav.removeEventListener('click', onNavClick);
      }
      if (form) form.removeEventListener('submit', onSubmit);
    };
  }, []);

  /* --- Interaksi: scroll-reveal + parallax kursor hero --- */
  useEffect(() => {
    const root = document.documentElement;
    // Skrip utama terbukti jalan: matikan pengaman rv-off dari skrip inline.
    if (window.__rv) {
      clearTimeout(window.__rv);
      window.__rv = null;
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* Scroll-reveal: elemen tampil fade+naik saat masuk viewport.
       Keadaan tersembunyi diatur CSS di bawah html.js; bila gerak
       dikurangi atau IntersectionObserver tidak ada, paksa tampil. */
    let observer = null;
    if (reduced || !('IntersectionObserver' in window)) {
      root.classList.add('rv-off');
    } else {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            observer.unobserve(el);
            el.classList.add('revealed');
            // Setelah transisi selesai, lepas kelas reveal agar
            // transisi hover kartu kembali ringan seperti semula.
            const finish = () => {
              el.classList.remove('revealed');
              el.classList.add('rv-done');
            };
            el.addEventListener('transitionend', function onEnd(e) {
              if (e.propertyName === 'transform') {
                el.removeEventListener('transitionend', onEnd);
                finish();
              }
            });
            setTimeout(finish, 1800);
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
      );
      document.querySelectorAll(REVEAL_SELECTOR).forEach((el) => observer.observe(el));
    }

    /* Parallax kursor di hero beranda: maskot, blob, dan 3 kartu
       melayang bergerak mengikuti mouse dengan kedalaman berbeda.
       Hanya pointer halus (mouse/trackpad), mati di layar sentuh
       dan saat prefers-reduced-motion. Dilembutkan dengan lerp rAF. */
    let raf = null;
    let onMove = null;
    let onLeave = null;
    const hero = document.querySelector('.edu-hero');
    const visual = document.querySelector('.edu-hero-visual');
    if (
      hero &&
      visual &&
      !reduced &&
      window.matchMedia('(pointer: fine)').matches
    ) {
      const layers = [
        { el: visual.querySelector('.edu-mascot'), d: 10 },
        { el: visual.querySelector('.edu-blob'), d: -7 },
        { el: visual.querySelector('.fc-1'), d: 20 },
        { el: visual.querySelector('.fc-2'), d: 28 },
        { el: visual.querySelector('.fc-3'), d: 15 },
      ].filter((l) => l.el);
      let tx = 0;
      let ty = 0;
      let cx = 0;
      let cy = 0;
      const loop = () => {
        cx += (tx - cx) * 0.07;
        cy += (ty - cy) * 0.07;
        layers.forEach((l) => {
          l.el.style.transform =
            'translate3d(' + (cx * l.d).toFixed(2) + 'px, ' + (cy * l.d).toFixed(2) + 'px, 0)';
        });
        if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) {
          raf = requestAnimationFrame(loop);
        } else {
          raf = null;
        }
      };
      const kick = () => {
        if (!raf) raf = requestAnimationFrame(loop);
      };
      onMove = (e) => {
        const r = hero.getBoundingClientRect();
        tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
        kick();
      };
      onLeave = () => {
        tx = 0;
        ty = 0;
        kick();
      };
      hero.addEventListener('mousemove', onMove);
      hero.addEventListener('mouseleave', onLeave);
    }

    return () => {
      if (observer) observer.disconnect();
      if (hero && onMove) hero.removeEventListener('mousemove', onMove);
      if (hero && onLeave) hero.removeEventListener('mouseleave', onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  /* --- Blog: pencarian + filter kategori (client-side) ---
     Data seluruh artikel tertanam di #blogData oleh _lib/blog.js, jadi
     pencarian menjangkau semua halaman pagination. Saat filter aktif,
     grid diisi hasil filter dan pagination disembunyikan; saat filter
     dikosongkan, tampilan statis asli halaman itu dipulihkan. */
  useEffect(() => {
    const input = document.getElementById('blogSearch');
    const grid = document.getElementById('blogGrid');
    const dataEl = document.getElementById('blogData');
    if (!input || !grid || !dataEl) return undefined;
    let katalog = [];
    try {
      katalog = JSON.parse(dataEl.textContent);
    } catch (e) {
      return undefined;
    }
    const countEl = document.getElementById('blogCount');
    const nav = document.querySelector('.pagination');
    const chips = Array.from(document.querySelectorAll('.cat-chip[data-kat]'));
    const gridAsli = grid.innerHTML;
    let katAktif = 'semua';
    let timer = null;

    const esc = (s) =>
      String(s).replace(
        /[&<>"']/g,
        (c) =>
          ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
      );

    // Markup kartu sama seperti kartu() di _lib/blog.js, plus kelas
    // rv-done agar kartu hasil render JS langsung terlihat (tidak
    // menunggu scroll-reveal).
    function kartuHtml(a) {
      const thumb = a.gambar
        ? '<a href="/artikel/' +
          esc(a.slug) +
          '"><img class="blog-thumb" src="' +
          esc(a.gambar) +
          '" alt="' +
          esc(a.kataKunci) +
          '" loading="lazy"></a>\n          '
        : '';
      const tags = (a.tags || [])
        .slice(0, 3)
        .map(
          (t) =>
            '<button type="button" class="tag-chip" data-tag="' +
            esc(t) +
            '">#' +
            esc(t) +
            '</button>'
        )
        .join(' ');
      return (
        '<article class="card blog-card rv-done">\n          ' +
        thumb +
        '<div class="card-top"><span class="cat-badge">' +
        esc(a.kategori) +
        '</span><span class="meta">' +
        esc(a.tanggal) +
        '</span></div>\n          <h3><a href="/artikel/' +
        esc(a.slug) +
        '">' +
        esc(a.judul) +
        '</a></h3>\n          <p>' +
        esc(a.ringkasan) +
        '</p>\n          ' +
        (tags ? '<div class="tag-row">' + tags + '</div>\n          ' : '') +
        '<a class="btn btn-outline-dark" href="/artikel/' +
        esc(a.slug) +
        '">Baca Artikel</a>\n        </article>'
      );
    }

    function terapkan() {
      const q = input.value.trim().toLowerCase();
      if (!q && katAktif === 'semua') {
        grid.innerHTML = gridAsli;
        // Node hasil pulihan adalah node baru: tandai selesai reveal
        // supaya tidak tersembunyi menunggu IntersectionObserver.
        grid
          .querySelectorAll('.card')
          .forEach((el) => el.classList.add('rv-done'));
        if (nav) nav.style.display = '';
        if (countEl) countEl.hidden = true;
        return;
      }
      const hasil = katalog.filter((a) => {
        if (katAktif !== 'semua' && a.kategori !== katAktif) return false;
        if (!q) return true;
        const teks = (
          a.judul +
          ' ' +
          a.ringkasan +
          ' ' +
          a.kategori +
          ' ' +
          a.kataKunci +
          ' ' +
          (a.tags || []).join(' ')
        ).toLowerCase();
        return q.split(/\s+/).every((kata) => teks.includes(kata));
      });
      grid.innerHTML = hasil.length
        ? hasil.map(kartuHtml).join('\n        ')
        : '<div class="blog-empty"><p>Tidak ada artikel yang cocok. Coba kata kunci lain atau pilih kategori Semua.</p><button type="button" class="btn btn-outline-dark" id="blogReset">Atur Ulang Filter</button></div>';
      if (nav) nav.style.display = 'none';
      if (countEl) {
        countEl.hidden = false;
        countEl.textContent =
          'Menampilkan ' + hasil.length + ' dari ' + katalog.length + ' artikel';
      }
      const reset = document.getElementById('blogReset');
      if (reset) reset.addEventListener('click', aturUlang);
    }

    function aturUlang() {
      input.value = '';
      katAktif = 'semua';
      chips.forEach((c) =>
        c.classList.toggle('active', c.getAttribute('data-kat') === 'semua')
      );
      terapkan();
    }

    const onInput = () => {
      clearTimeout(timer);
      timer = setTimeout(terapkan, 150);
    };
    const onChip = (e) => {
      const btn = e.target.closest('.cat-chip[data-kat]');
      if (!btn) return;
      katAktif = btn.getAttribute('data-kat');
      chips.forEach((c) => c.classList.toggle('active', c === btn));
      terapkan();
    };
    const onTag = (e) => {
      const btn = e.target.closest('.tag-chip[data-tag]');
      if (!btn) return;
      input.value = btn.getAttribute('data-tag');
      terapkan();
      input.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    input.addEventListener('input', onInput);
    document.addEventListener('click', onChip);
    grid.addEventListener('click', onTag);

    // Preset dari URL: /blog?kategori=... dan /blog?cari=...
    // (dipakai lencana kategori dan chip tag di halaman artikel).
    const params = new URLSearchParams(location.search);
    const katParam = params.get('kategori');
    const cariParam = params.get('cari');
    if (
      katParam &&
      chips.some((c) => c.getAttribute('data-kat') === katParam)
    ) {
      katAktif = katParam;
      chips.forEach((c) =>
        c.classList.toggle('active', c.getAttribute('data-kat') === katParam)
      );
    }
    if (cariParam) input.value = cariParam;
    if (katParam || cariParam) terapkan();

    return () => {
      input.removeEventListener('input', onInput);
      document.removeEventListener('click', onChip);
      grid.removeEventListener('click', onTag);
      clearTimeout(timer);
    };
  }, []);

  // Kepala halaman blog sticky: ukur tinggi header situs dan band
  // judul supaya band menempel rapat di bawah header dan sidebar
  // menempel tepat di bawah band (variabel --nav-h dan --blog-head-h
  // di globals.css). Saat scroll mentok bawah, sidebar terdorong naik
  // oleh ujung layout; band digeser naik sejumlah yang sama lewat
  // transform supaya tidak menutupi sidebar (keduanya bergerak seperti
  // satu kesatuan, band akhirnya bersembunyi di balik header situs).
  useEffect(() => {
    const head = document.querySelector('.blog-head');
    if (!head) return undefined;
    const nav = document.querySelector('.site-nav');
    const layout = document.querySelector('.blog-layout');
    const side = document.querySelector('.blog-side');
    const root = document.documentElement;
    const setVars = () => {
      if (nav) root.style.setProperty('--nav-h', `${nav.offsetHeight}px`);
      root.style.setProperty('--blog-head-h', `${head.offsetHeight}px`);
    };
    let ticking = false;
    const coordinate = () => {
      if (getComputedStyle(head).position !== 'sticky' || !layout || !side) {
        head.style.transform = '';
        return;
      }
      const gap = parseFloat(getComputedStyle(layout).marginTop) || 0;
      const stuckBottom =
        (nav ? nav.offsetHeight : 0) +
        head.offsetHeight +
        gap +
        side.offsetHeight;
      const collision = stuckBottom - layout.getBoundingClientRect().bottom;
      head.style.transform =
        collision > 0
          ? `translateY(${-Math.min(collision, head.offsetHeight)}px)`
          : '';
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        coordinate();
      });
    };
    setVars();
    coordinate();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        setVars();
        coordinate();
      });
    }
    window.addEventListener('resize', setVars);
    window.addEventListener('resize', onScroll);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('resize', setVars);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return null;
}
