/**
 * Modul API Terpusat untuk Galeri & Berita (Google Apps Script)
 * Menyediakan fallback lokal apabila GAS_WEBAPP_URL belum dikonfigurasi.
 */
(function (global) {
  const FALLBACK_GALERI = [
    {
      id: 'local-panorama',
      title: 'Panorama Alam & Persawahan Batualu Selatan',
      description: 'Pemandangan hamparan hijau perbukitan, kabut pagi, dan persawahan warga Lembang Batualu Selatan.',
      category: 'Alam & Budaya',
      imageUrl: 'assets/images/hero-panorama.jpg',
      date: '20 Nov 2026'
    },
    {
      id: 'local-pembangunan',
      title: 'Pembangunan & Peningkatan Jalan Lembang',
      description: 'Pengerjaan peningkatan akses jalan poros dusun untuk memperlancar mobilitas hasil pertanian warga.',
      category: 'Pembangunan',
      imageUrl: 'assets/images/hero-pembangunan.jpg',
      date: '15 Nov 2026'
    },
    {
      id: 'local-bantuan',
      title: 'Penyaluran Bantuan Pangan Masyarakat',
      description: 'Kepala Lembang bersama perangkat menyalurkan bantuan pangan beras dan minyak goreng kepada warga penerima manfaat.',
      category: 'Sosial & Kesejahteraan',
      imageUrl: 'assets/images/hero-bantuan.webp',
      date: '10 Nov 2026'
    }
  ];

  const FALLBACK_BERITA = [
    {
      slug: 'musrenbanglem-tahun-anggaran-2027',
      judul: 'Musyawarah Perencanaan Pembangunan Lembang (Musrenbanglem) Tahun Anggaran 2027',
      kategori: 'Pembangunan',
      tanggal: '24 Oktober 2026',
      penulis: 'Humas Lembang',
      ringkasan: 'Pemerintah Lembang bersama BPL dan tokoh adat Tongkonan merumuskan skala prioritas pembangunan jalan rabat beton dan irigasi persawahan.',
      konten:
        'Pemerintah Lembang Batualu Selatan bersama Badan Permusyawaratan Lembang (BPL), kepala dusun/kampong, serta tokoh adat dan masyarakat menggelar Musyawarah Perencanaan Pembangunan Lembang (Musrenbanglem) untuk Tahun Anggaran 2027.\n\n' +
        'Dalam forum musyawarah yang berlangsung di Aula Kantor Lembang Batualu Selatan, warga dari empat dusun—Katapi, Barua, Buntu Toraya, dan Tamporan—menyampaikan usulan prioritas pembangunan fisik maupun pemberdayaan masyarakat.\n\n' +
        'Beberapa poin utama yang disepakati meliputi kelanjutan rabat beton jalan tani, perbaikan saluran irigasi persawahan, penguatan layanan posyandu, serta dukungan digitalisasi pelayanan administrasi warga melalui portal Lembang Digital.',
      imageUrl: 'assets/images/hero-pembangunan.jpg'
    },
    {
      slug: 'panen-raya-kopi-arabika-organik-batualu-selatan',
      judul: 'Kelompok Tani Batualu Selatan Sukses Gelar Panen Raya Kopi Arabika Organik',
      kategori: 'Ekonomi & Pertanian',
      tanggal: '18 Oktober 2026',
      penulis: 'Kaur Ekonomi & Pembangunan',
      ringkasan: 'Dukungan bibit unggul dan pelatihan pascapanen menghasilkan biji kopi berkualitas ekspor dengan nilai jual tinggi bagi petani lokal.',
      konten:
        'Kelompok tani binaan Pemerintah Lembang Batualu Selatan merayakan panen raya kopi arabika organik yang ditanam di kawasan perbukitan subur Kecamatan Sangalla Selatan.\n\n' +
        'Melalui pendampingan teknik budidaya ramah lingkungan serta proses pengolahan pascapanen yang terstandar, kualitas biji kopi petani lokal semakin diminati oleh pembeli regional maupun eksportir kopi Toraja.\n\n' +
        'Pemerintah Lembang berkomitmen terus memfasilitasi akses permodalan, peralatan pengupas kopi, serta perluasan akses jalan produksi pertanian agar kesejahteraan petani semakin meningkat.',
      imageUrl: 'assets/images/hero-panorama.jpg'
    },
    {
      slug: 'penyaluran-bantuan-pangan-warga-batualu-selatan',
      judul: 'Penyaluran Bantuan Pangan Terpadu bagi Keluarga Penerima Manfaat',
      kategori: 'Sosial',
      tanggal: '10 Oktober 2026',
      penulis: 'Kasi Kemasyarakatan',
      ringkasan: 'Pemerintah Lembang menyalurkan paket bantuan pangan pokok secara transparan dan tepat sasaran di kantor lembang.',
      konten:
        'Pemerintah Lembang Batualu Selatan menyalurkan bantuan pangan pokok berupa beras medium dan minyak goreng kepada Keluarga Penerima Manfaat (KPM) yang telah terdata secara resmi.\n\n' +
        'Penyaluran dipimpin langsung oleh Kepala Lembang Pradyan Rizky Londong Allo bersama perangkat lembang guna memastikan proses distribusi berjalan tertib, transparan, dan tepat sasaran bagi warga yang membutuhkan.',
      imageUrl: 'assets/images/hero-bantuan.webp'
    }
  ];

  function getConfig() {
    return global.LEMBANG_CONFIG || {
      LEMBANG_ID: 'batualu-selatan',
      LEMBANG_NAME: 'Lembang Batualu Selatan',
      GAS_WEBAPP_URL: '',
      WHATSAPP_ADMIN: '6282254325707'
    };
  }

  function resolveDriveImageUrl(fileIdOrUrl) {
    if (!fileIdOrUrl) return 'assets/images/hero-panorama.jpg';
    const val = String(fileIdOrUrl).trim();
    if (val.startsWith('http://') || val.startsWith('https://') || val.startsWith('assets/')) {
      return val;
    }
    return `https://lh3.googleusercontent.com/d/${encodeURIComponent(val)}`;
  }

  async function fetchGaleri() {
    const cfg = getConfig();
    if (!cfg.GAS_WEBAPP_URL) {
      return { source: 'fallback', items: FALLBACK_GALERI };
    }

    try {
      const url = `${cfg.GAS_WEBAPP_URL}?action=galeri&lembangName=${encodeURIComponent(cfg.LEMBANG_NAME)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json.status === 'success' && Array.isArray(json.items)) {
        const items = json.items.map((item) => ({
          ...item,
          imageUrl: item.imageUrl || resolveDriveImageUrl(item.id)
        }));
        return { source: 'gas', items };
      }
      throw new Error(json.message || 'Format respons galeri tidak valid');
    } catch (err) {
      console.warn('Gagal memuat galeri dari GAS, menggunakan data pratinjau lokal:', err);
      return { source: 'fallback', error: err.message, items: FALLBACK_GALERI };
    }
  }

  async function fetchBeritaList() {
    const cfg = getConfig();
    if (!cfg.GAS_WEBAPP_URL) {
      return { source: 'fallback', items: FALLBACK_BERITA };
    }

    try {
      const url = `${cfg.GAS_WEBAPP_URL}?action=berita&lembangName=${encodeURIComponent(cfg.LEMBANG_NAME)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json.status === 'success' && Array.isArray(json.items)) {
        const items = json.items.map((item) => ({
          ...item,
          imageUrl: item.imageUrl || resolveDriveImageUrl(item.fileId)
        }));
        return { source: 'gas', items };
      }
      throw new Error(json.message || 'Format respons berita tidak valid');
    } catch (err) {
      console.warn('Gagal memuat berita dari GAS, menggunakan data pratinjau lokal:', err);
      return { source: 'fallback', error: err.message, items: FALLBACK_BERITA };
    }
  }

  async function fetchBeritaDetail(slug) {
    const cfg = getConfig();
    if (!cfg.GAS_WEBAPP_URL) {
      const article = FALLBACK_BERITA.find((b) => b.slug === slug) || null;
      const related = FALLBACK_BERITA.filter((b) => b.slug !== slug).slice(0, 3);
      return { source: 'fallback', article, related };
    }

    try {
      const url = `${cfg.GAS_WEBAPP_URL}?action=berita&lembangName=${encodeURIComponent(cfg.LEMBANG_NAME)}&slug=${encodeURIComponent(slug)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json.status === 'success') {
        const article = json.article
          ? { ...json.article, imageUrl: json.article.imageUrl || resolveDriveImageUrl(json.article.fileId) }
          : null;
        const related = Array.isArray(json.related)
          ? json.related.map((item) => ({ ...item, imageUrl: item.imageUrl || resolveDriveImageUrl(item.fileId) }))
          : [];
        return { source: 'gas', article, related };
      }
      throw new Error(json.message || 'Format respons detail berita tidak valid');
    } catch (err) {
      console.warn('Gagal memuat detail berita dari GAS, menggunakan fallback lokal:', err);
      const article = FALLBACK_BERITA.find((b) => b.slug === slug) || null;
      const related = FALLBACK_BERITA.filter((b) => b.slug !== slug).slice(0, 3);
      return { source: 'fallback', error: err.message, article, related };
    }
  }

  global.LembangMediaAPI = {
    getConfig,
    resolveDriveImageUrl,
    fetchGaleri,
    fetchBeritaList,
    fetchBeritaDetail
  };
})(window);
