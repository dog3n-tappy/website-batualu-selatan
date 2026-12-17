/**
 * Logika Aplikasi Web Lembang Batualu Selatan, Tana Toraja
 * Pengembang: Full-Stack Senior Developer
 */

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initMobileMenu();
  initDesktopScrollSpy();
  initCounters();
  initAdministrationService();
  initLetterDirectory();
  initSocialDataCharts();
  initApbdChart();
  initSmoothScroll();
  initHeroCarousel();
  initGalleryShowcaseCarousel();
  initHomeBeritaSection();
  initFileUploadPreviews();
  initBackToTopButton();
  initScrollReveal();
});

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* ==========================================================================
   1. MANAJEMEN TEMA (DARK / LIGHT MODE)
   ========================================================================== */
function initThemeToggle() {
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const themeIcon = document.getElementById('themeIcon');
  const html = document.documentElement;

  const savedTheme = localStorage.getItem('theme');
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

  if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
    html.classList.add('dark');
    updateThemeIcon(true);
  } else {
    html.classList.remove('dark');
    updateThemeIcon(false);
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const isDark = html.classList.toggle('dark');
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
      updateThemeIcon(isDark);
      
      if (window.apbdChartInstance) {
        updateChartTheme(isDark);
      }
    });
  }

  function updateThemeIcon(isDark) {
    if (!themeIcon) return;
    if (isDark) {
      themeIcon.className = 'fas fa-sun text-amber-400 text-lg';
    } else {
      themeIcon.className = 'fas fa-moon text-slate-600 text-lg';
    }
  }
}

/* ==========================================================================
   2. NAVIGASI RESPONSIF, ORIGIN-AWARE MOBILE DRAWER & DESKTOP SCROLLSPY
   ========================================================================== */
function initMobileMenu() {
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileNav = document.getElementById('mobileNav');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  if (!mobileMenuBtn || !mobileNav) return;

  mobileNav.classList.add('origin-aware-menu');

  function openMenu() {
    const btnRect = mobileMenuBtn.getBoundingClientRect();
    const originX = Math.round(btnRect.left + btnRect.width / 2);
    mobileNav.style.transformOrigin = `${originX}px top`;
    mobileNav.classList.remove('hidden');
    requestAnimationFrame(() => {
      mobileNav.classList.add('is-open');
    });
  }

  function closeMenu() {
    mobileNav.classList.remove('is-open');
    setTimeout(() => {
      if (!mobileNav.classList.contains('is-open')) {
        mobileNav.classList.add('hidden');
      }
    }, 220);
  }

  mobileMenuBtn.addEventListener('click', () => {
    if (mobileNav.classList.contains('hidden')) {
      openMenu();
    } else {
      closeMenu();
    }
  });

  mobileLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
  });
}

function initDesktopScrollSpy() {
  const navLinks = Array.from(document.querySelectorAll('header nav a[href^="#"]'));
  if (navLinks.length === 0) return;

  const sectionPairs = navLinks
    .map(link => {
      const id = link.getAttribute('href').slice(1);
      const section = id ? document.getElementById(id) : null;
      return section ? { link, section } : null;
    })
    .filter(Boolean);

  if (sectionPairs.length === 0) return;

  function updateActiveNav() {
    const scrollPos = window.scrollY + 140;
    let currentPair = sectionPairs[0];
    for (const pair of sectionPairs) {
      if (pair.section.offsetTop <= scrollPos) {
        currentPair = pair;
      }
    }
    sectionPairs.forEach(({ link }) => {
      link.classList.toggle('nav-link-active', link === currentPair.link);
    });
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav();
}

function initSmoothScroll() {
  const navLinks = document.querySelectorAll('a[href^="#"]');
  navLinks.forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || targetId === '') return;
      
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        targetElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });
}

/* ==========================================================================
   3. ANIMASI COUNTER STATISTIK DEMOGRAFI
   ========================================================================== */
function initCounters() {
  const counters = document.querySelectorAll('.counter-number');
  const speed = 35;
  let animated = false;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !animated) {
        animated = true;
        counters.forEach(counter => {
          const target = +counter.getAttribute('data-target');
          const countTo = target;
          let current = 0;
          const step = Math.ceil(countTo / speed);

          const updateCount = () => {
            current += step;
            if (current < countTo) {
              counter.innerText = current.toLocaleString('id-ID');
              requestAnimationFrame(updateCount);
            } else {
              counter.innerText = countTo.toLocaleString('id-ID');
            }
          };

          updateCount();
        });
      }
    });
  }, { threshold: 0.25 });

  const statsSection = document.getElementById('statistik');
  if (statsSection) {
    observer.observe(statsSection);
  }
}

/* ==========================================================================
   4. LAYANAN ADMINISTRASI MANDIRI & PRATINJAU SURAT RESMI (29 JENIS SURAT)
   ========================================================================== */
const LETTER_TYPES = {
  SKTM: {
    code: '470',
    label: 'Surat Keterangan Tidak Mampu',
    judul: 'SURAT KETERANGAN TIDAK MAMPU',
    perihal: 'Menerangkan bahwa nama dan keluarga yang bersangkutan merupakan warga Lembang Batualu Selatan yang tergolong keluarga kurang mampu untuk keperluan beasiswa pendidikan maupun keringanan biaya layanan sosial/kesehatan.'
  },
  SKU: {
    code: '503',
    label: 'Surat Keterangan Usaha',
    judul: 'SURAT KETERANGAN USAHA',
    perihal: 'Menerangkan bahwa nama yang bersangkutan adalah warga Lembang Batualu Selatan yang benar-benar memiliki kegiatan usaha aktif dan produktif di wilayah Lembang Batualu Selatan.'
  },
  SKUASA: {
    code: '470',
    label: 'Surat Kuasa',
    judul: 'SURAT KUASA',
    perihal: 'Menerangkan pelimpahan kuasa pengurusan administrasi atau kepentingan hukum/warga dari pemberi kuasa kepada penerima kuasa sesuai data dan ketentuan yang berlaku di Lembang Batualu Selatan.'
  },
  SKAW: {
    code: '474',
    label: 'Surat Keterangan Ahli Waris',
    judul: 'SURAT KETERANGAN AHLI WARIS',
    perihal: 'Menerangkan status kekerabatan dan penetapan ahli waris yang sah dari warga Lembang Batualu Selatan berdasarkan keterangan keluarga dan dokumen kependudukan yang berlaku.'
  },
  SKD: {
    code: '470',
    label: 'Surat Keterangan Domisili',
    judul: 'SURAT KETERANGAN DOMISILI',
    perihal: 'Menerangkan dengan sesungguhnya bahwa nama tersebut di atas benar berdomisili dan bertempat tinggal secara sah di wilayah Lembang Batualu Selatan.'
  },
  SKT: {
    code: '590',
    label: 'Surat Keterangan Tanah',
    judul: 'SURAT KETERANGAN TANAH',
    perihal: 'Menerangkan letak, batas, dan status penguasaan bidang tanah yang berada di wilayah administratif Lembang Batualu Selatan.'
  },
  SKJD: {
    code: '474',
    label: 'Surat Keterangan Janda/Duda',
    judul: 'SURAT KETERANGAN JANDA / DUDA',
    perihal: 'Menerangkan bahwa nama yang bersangkutan berstatus janda atau duda dan tercatat secara resmi sebagai warga Lembang Batualu Selatan.'
  },
  SKMATI: {
    code: '474',
    label: 'Surat Keterangan Kematian',
    judul: 'SURAT KETERANGAN KEMATIAN',
    perihal: 'Menerangkan peristiwa meninggal dunia warga yang tercatat di wilayah Lembang Batualu Selatan untuk keperluan pencatatan sipil dan administrasi keluarga.'
  },
  SKPP: {
    code: '475',
    label: 'Surat Keterangan Pindah Penduduk',
    judul: 'SURAT KETERANGAN PINDAH PENDUDUK',
    perihal: 'Menerangkan permohonan perpindahan domisili penduduk dari wilayah Lembang Batualu Selatan ke daerah tujuan sesuai ketentuan kependudukan.'
  },
  SKKERJA: {
    code: '560',
    label: 'Surat Keterangan Pekerjaan',
    judul: 'SURAT KETERANGAN PEKERJAAN',
    perihal: 'Menerangkan profesi dan aktivitas pekerjaan sehari-hari dari warga yang bersangkutan di wilayah Lembang Batualu Selatan.'
  },
  SKBM: {
    code: '474',
    label: 'Surat Keterangan Belum Menikah',
    judul: 'SURAT KETERANGAN BELUM MENIKAH',
    perihal: 'Menerangkan bahwa nama yang bersangkutan berstatus belum pernah menikah menurut catatan kependudukan di Lembang Batualu Selatan.'
  },
  SKOT: {
    code: '470',
    label: 'Surat Keluasan Orang Tua',
    judul: 'SURAT KELUASAN ORANG TUA',
    perihal: 'Menerangkan pernyataan izin atau persetujuan resmi orang tua/wali terhadap rencana kegiatan atau administrasi anak yang bersangkutan.'
  },
  SKPT: {
    code: '590',
    label: 'Surat Kepemilikan Tanah',
    judul: 'SURAT KEPEMILIKAN TANAH',
    perihal: 'Menerangkan riwayat dan pengakuan kepemilikan atas bidang tanah di wilayah Lembang Batualu Selatan sesuai data registrasi lembang.'
  },
  SPGS: {
    code: '590',
    label: 'Surat Pernyataan Gadai/Sawah',
    judul: 'SURAT PERNYATAAN GADAI / SAWAH',
    perihal: 'Menerangkan kesepakatan perjanjian gadai lahan/sawah antara pihak pemilik dan penerima gadai di wilayah Lembang Batualu Selatan.'
  },
  SIK: {
    code: '300',
    label: 'Surat Izin Keramaian',
    judul: 'SURAT IZIN KERAMAIAN',
    perihal: 'Memberikan keterangan pengantar izin penyelenggaraan kegiatan masyarakat atau acara keluarga dengan tetap menjaga ketertiban dan keamanan lingkungan.'
  },
  SIPH: {
    code: '524',
    label: 'Surat Izin Potong Hewan',
    judul: 'SURAT IZIN POTONG HEWAN',
    perihal: 'Menerangkan izin pemotongan hewan ternak untuk keperluan acara adat, keluarga, atau konsumsi masyarakat di wilayah Lembang Batualu Selatan.'
  },
  SREK: {
    code: '470',
    label: 'Surat Rekomendasi',
    judul: 'SURAT REKOMENDASI',
    perihal: 'Memberikan rekomendasi resmi Pemerintah Lembang Batualu Selatan atas permohonan kegiatan, bantuan, atau urusan administrasi pemohon.'
  },
  SKBN: {
    code: '470',
    label: 'Surat Keterangan Beda Nama',
    judul: 'SURAT KETERANGAN BEDA NAMA',
    perihal: 'Menerangkan bahwa perbedaan penulisan nama pada dokumen kependudukan/ijazah/sertifikat merujuk pada satu orang yang sama.'
  },
  SUND: {
    code: '005',
    label: 'Surat Undangan',
    judul: 'SURAT UNDANGAN RESMI',
    perihal: 'Menyampaikan undangan resmi Pemerintah Lembang Batualu Selatan untuk menghadiri rapat, musyawarah lembang, atau kegiatan kemasyarakatan.'
  },
  SKKB: {
    code: '300',
    label: 'Surat Keterangan Berkelakuan Baik',
    judul: 'SURAT KETERANGAN BERKELAKUAN BAIK',
    perihal: 'Menerangkan bahwa nama yang bersangkutan berkelakuan baik, menaati norma sosial/adat, dan tidak sedang tersangkut perkara hukum di lingkungan masyarakat.'
  },
  SKPOT: {
    code: '470',
    label: 'Surat Keterangan Penghasilan Orang Tua',
    judul: 'SURAT KETERANGAN PENGHASILAN ORANG TUA',
    perihal: 'Menerangkan perkiraan penghasilan bulanan orang tua/wali pemohon sebagai kelengkapan pengajuan beasiswa atau administrasi pendidikan.'
  },
  SKSI: {
    code: '474',
    label: 'Surat Keterangan Suami Istri',
    judul: 'SURAT KETERANGAN SUAMI ISTRI',
    perihal: 'Menerangkan bahwa kedua nama yang tercantum adalah benar pasangan suami istri sah yang berdomisili di wilayah Lembang Batualu Selatan.'
  },
  SKJB: {
    code: '590',
    label: 'Surat Keterangan Jual Beli',
    judul: 'SURAT KETERANGAN JUAL BELI',
    perihal: 'Menerangkan transaksi jual beli aset/tanah/harta benda yang diketahui oleh Pemerintah Lembang Batualu Selatan dan para saksi.'
  },
  SKKUBUR: {
    code: '474',
    label: 'Surat Keterangan Penguburan',
    judul: 'SURAT KETERANGAN PENGUBURAN',
    perihal: 'Menerangkan pelaksanaan pemakaman/penguburan jenazah warga di wilayah Lembang Batualu Selatan sesuai tata cara adat dan ketentuan yang berlaku.'
  },
  SKEST: {
    code: '590',
    label: 'Surat Kesepakatan Tanah',
    judul: 'SURAT KESEPAKATAN TANAH',
    perihal: 'Menerangkan kesepakatan batas, pembagian, atau penyelesaian urusan tanah antar pihak terkait di wilayah Lembang Batualu Selatan.'
  },
  SKHILANG: {
    code: '300',
    label: 'Surat Keterangan Hilang',
    judul: 'SURAT KETERANGAN HILANG',
    perihal: 'Menerangkan laporan kehilangan dokumen/barang milik warga sebagai surat pengantar pengurusan penerbitan ulang di instansi terkait.'
  },
  SKMETER: {
    code: '671',
    label: 'Surat Keterangan Meteran',
    judul: 'SURAT KETERANGAN METERAN',
    perihal: 'Menerangkan kepemilikan dan lokasi bangunan rumah tangga/usaha warga untuk keperluan pemasangan atau administrasi meteran listrik/air.'
  },
  SKBBM: {
    code: '541',
    label: 'Surat Keterangan Pengambilan Minyak BBM',
    judul: 'SURAT KETERANGAN PENGAMBILAN MINYAK BBM',
    perihal: 'Menerangkan kebutuhan bahan bakar minyak (BBM) bersubsidi untuk mendukung alat mesin pertanian, usaha mikro, atau operasional warga di Lembang Batualu Selatan.'
  },
  SKSPPT: {
    code: '973',
    label: 'Surat Keterangan SPPT',
    judul: 'SURAT KETERANGAN SPPT (PBB)',
    perihal: 'Menerangkan keterangan objek pajak/Surat Pemberitahuan Pajak Terutang (SPPT PBB) milik warga yang berada di wilayah Lembang Batualu Selatan.'
  }
};

function initLetterDirectory() {
  const container = document.getElementById('letterDirectoryList');
  const filterInput = document.getElementById('filterSuratInput');
  const selectEl = document.getElementById('jenisSurat');
  if (!container || !selectEl) return;

  const entries = Object.entries(LETTER_TYPES);

  function renderDirectory(query = '') {
    const q = query.trim().toLowerCase();
    const filtered = entries.filter(([, item]) => item.label.toLowerCase().includes(q));

    if (filtered.length === 0) {
      container.innerHTML = '<p class="text-xs text-slate-400 italic py-2">Jenis surat tidak ditemukan.</p>';
      return;
    }

    container.innerHTML = filtered.map(([key, item]) => {
      const isSelected = selectEl.value === key;
      const activeClass = isSelected
        ? 'bg-emerald-600 text-white border-emerald-600'
        : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-500 hover:text-emerald-700 dark:hover:text-emerald-300';

      return `<button type="button" data-letter-key="${key}" class="letter-chip px-2.5 py-1.5 rounded-lg border text-[11px] font-medium text-left transition ${activeClass}">${escapeHtml(item.label)}</button>`;
    }).join('');

    container.querySelectorAll('.letter-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-letter-key');
        selectEl.value = key;
        renderDirectory(filterInput ? filterInput.value : '');
        selectEl.focus();
      });
    });
  }

  renderDirectory();

  if (filterInput) {
    filterInput.addEventListener('input', () => {
      renderDirectory(filterInput.value);
    });
  }

  selectEl.addEventListener('change', () => {
    renderDirectory(filterInput ? filterInput.value : '');
  });
}

function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve({
        name: file.name,
        mimeType: file.type || 'application/octet-stream',
        size: file.size,
        base64
      });
    };
    reader.onerror = () => reject(new Error('Gagal membaca file lampiran.'));
    reader.readAsDataURL(file);
  });
}

function generateRegistrationNumber() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(100 + Math.random() * 900);
  return `REG-${y}${m}${d}-${rand}`;
}

function initAdministrationService() {
  const letterForm = document.getElementById('letterRequestForm');
  const letterModal = document.getElementById('letterModal');
  const closeModalBtn = document.getElementById('closeLetterModalBtn');
  const printLetterBtn = document.getElementById('printLetterBtn');
  const submitBtn = letterForm ? letterForm.querySelector('button[type="submit"]') : null;
  const statusBanner = document.getElementById('letterSubmitStatus');

  if (letterForm) {
    letterForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const nama = document.getElementById('namaLengkap').value.trim();
      const nik = document.getElementById('nik').value.trim();
      const whatsapp = document.getElementById('whatsapp').value.trim();
      const jenisSurat = document.getElementById('jenisSurat').value;
      const dusunSelect = document.getElementById('dusunPemohon');
      const dusun = dusunSelect ? dusunSelect.value : 'Lembang Batualu Selatan';
      const keperluan = document.getElementById('keperluanSurat').value.trim();
      const ktpInput = document.getElementById('berkasKtp');
      const kkInput = document.getElementById('berkasKk');
      const lainInput = document.getElementById('berkasLain');

      if (!nama || !nik || !whatsapp || !jenisSurat) {
        alert('Mohon lengkapi semua bidang formulir yang diwajibkan.');
        return;
      }

      if (nik.length < 16) {
        alert('Nomor Induk Kependudukan (NIK) minimal 16 digit angka.');
        return;
      }

      const cfg = window.LEMBANG_CONFIG || {};
      const maxBytes = (cfg.MAX_UPLOAD_MB || 5) * 1024 * 1024;
      const ktpFile = ktpInput && ktpInput.files.length > 0 ? ktpInput.files[0] : null;
      const kkFile = kkInput && kkInput.files.length > 0 ? kkInput.files[0] : null;
      const lainFile = lainInput && lainInput.files.length > 0 ? lainInput.files[0] : null;

      if (!ktpFile) {
        alert('Mohon unggah Foto / Scan KTP Elektronik terlebih dahulu.');
        if (ktpInput) ktpInput.focus();
        return;
      }

      if (!kkFile) {
        alert('Mohon unggah Foto / Scan Kartu Keluarga (KK) terlebih dahulu.');
        if (kkInput) kkInput.focus();
        return;
      }

      const selectedEntries = [
        { label: 'KTP', display: 'KTP Elektronik', file: ktpFile },
        { label: 'KK', display: 'Kartu Keluarga (KK)', file: kkFile }
      ];
      if (lainFile) {
        selectedEntries.push({ label: 'Pendukung', display: 'Berkas Pendukung', file: lainFile });
      }

      for (const entry of selectedEntries) {
        if (entry.file.size > maxBytes) {
          alert(`Ukuran berkas ${entry.display} maksimal ${cfg.MAX_UPLOAD_MB || 5} MB.`);
          return;
        }
      }

      const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin text-base"></i><span>Mengirim Berkas &amp; Menyimpan Data...</span>';
      }

      const noRegistrasi = generateRegistrationNumber();
      const letterInfo = LETTER_TYPES[jenisSurat] || { judul: jenisSurat };
      const lampiranLabel = selectedEntries.map((entry) => entry.display).join(', ');

      try {
        const filesPayload = await Promise.all(
          selectedEntries.map(async (entry) => {
            const encoded = await readFileAsBase64(entry.file);
            return {
              label: entry.label,
              ...encoded
            };
          })
        );

        let serverStatus = 'local';
        let serverMessage = 'Pratinjau surat dibuat (mode lokal — endpoint GAS belum diisi di js/config.js).';

        if (cfg.GAS_WEBAPP_URL) {
          const payload = {
            lembangId: cfg.LEMBANG_ID || 'batualu-selatan',
            lembangName: cfg.LEMBANG_NAME || 'Lembang Batualu Selatan',
            noRegistrasi,
            nik,
            nama,
            whatsapp,
            dusun,
            jenisSurat,
            judulSurat: letterInfo.judul,
            perihal: letterInfo.perihal || '',
            keperluan: keperluan || 'Keperluan administrasi kependudukan pemohon.',
            lampiranLabel,
            files: filesPayload
          };

          const response = await fetch(cfg.GAS_WEBAPP_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify(payload)
          });

          const result = await response.json();
          if (result.status !== 'success') {
            throw new Error(result.message || 'Gagal menyimpan permohonan ke server.');
          }

          serverStatus = 'saved';
          serverMessage = `Permohonan tersimpan di sistem Lembang Digital dengan No. Registrasi ${result.noRegistrasi || noRegistrasi}.`;
        }

        if (statusBanner) {
          statusBanner.classList.remove('hidden', 'bg-red-50', 'text-red-700', 'border-red-200', 'bg-amber-50', 'text-amber-800', 'border-amber-200', 'bg-emerald-50', 'text-emerald-800', 'border-emerald-200');
          if (serverStatus === 'saved') {
            statusBanner.classList.add('bg-emerald-50', 'text-emerald-800', 'border-emerald-200');
          } else {
            statusBanner.classList.add('bg-amber-50', 'text-amber-800', 'border-amber-200');
          }
          statusBanner.textContent = serverMessage;
        }

        generateLetterPreview({
          nama,
          nik,
          whatsapp,
          jenisSurat,
          dusun,
          noRegistrasi,
          keperluan: keperluan || 'Keperluan administrasi kependudukan pemohon.',
          berkasName: lampiranLabel
        });

        if (letterModal) {
          letterModal.classList.remove('hidden');
          letterModal.classList.add('flex');
        }
      } catch (err) {
        console.error('Error pengajuan surat:', err);
        if (statusBanner) {
          statusBanner.classList.remove('hidden', 'bg-emerald-50', 'text-emerald-800', 'border-emerald-200', 'bg-amber-50', 'text-amber-800', 'border-amber-200');
          statusBanner.classList.add('bg-red-50', 'text-red-700', 'border-red-200');
          statusBanner.textContent = `Gagal mengirim ke server: ${err.message}. Silakan coba lagi atau hubungi perangkat lembang.`;
        } else {
          alert(`Gagal mengirim permohonan: ${err.message}`);
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHtml;
        }
      }
    });
  }

  if (closeModalBtn && letterModal) {
    closeModalBtn.addEventListener('click', () => {
      letterModal.classList.add('hidden');
      letterModal.classList.remove('flex');
    });
  }

  if (printLetterBtn) {
    printLetterBtn.addEventListener('click', () => {
      window.print();
    });
  }
}

function generateLetterPreview(data) {
  const previewContainer = document.getElementById('printableArea');
  if (!previewContainer) return;

  const today = new Date();
  const dateFormatted = today.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  const letterInfo = LETTER_TYPES[data.jenisSurat] || {
    code: '470',
    judul: 'SURAT KETERANGAN ADMINISTRASI',
    perihal: 'Menerangkan kelengkapan data administrasi kependudukan di wilayah Lembang Batualu Selatan.'
  };

  const domisiliText = data.dusun && data.dusun !== 'Lembang Batualu Selatan'
    ? `${data.dusun}, Lembang Batualu Selatan, Kec. Sangalla Selatan, Tana Toraja`
    : 'Lembang Batualu Selatan, Kec. Sangalla Selatan, Tana Toraja';

  previewContainer.innerHTML = `
    <div style="font-family: 'Times New Roman', Times, serif;">
      <div class="border-b-4 border-double border-slate-900 pb-3 mb-6 text-center text-slate-900">
        <div class="flex items-center justify-center gap-4 mb-2">
          <div class="w-16 h-16 flex items-center justify-center shrink-0">
            <img src="assets/images/logo-tana-toraja.png" alt="Logo Kabupaten Tana Toraja" class="w-full h-full object-contain">
          </div>
          <div>
            <h4 class="text-xs uppercase tracking-widest font-semibold text-slate-800">Pemerintah Kabupaten Tana Toraja</h4>
            <h4 class="text-xs uppercase tracking-widest font-semibold text-slate-800">Kecamatan Sangalla Selatan</h4>
            <h2 class="text-xl md:text-2xl font-bold uppercase tracking-wide text-slate-950">Pemerintah Lembang Batualu Selatan</h2>
            <p class="text-[11px] text-slate-700">Alamat: Jl. Poros Batualu - Sangalla, Kode Pos 91881 | Surel: batualuselatan@tanatorajakab.go.id</p>
          </div>
        </div>
      </div>

      <div class="text-center mb-6">
        <h3 class="text-lg font-bold underline uppercase tracking-wide text-slate-900">${escapeHtml(letterInfo.judul)}</h3>
        <p class="text-sm text-slate-800 mt-1">Nomor: ........................................</p>
      </div>

      <div class="text-slate-900 text-sm leading-relaxed space-y-4 mb-8">
        <p>Yang bertanda tangan di bawah ini, Kepala Lembang Batualu Selatan, Kecamatan Sangalla Selatan, Kabupaten Tana Toraja, dengan ini menerangkan bahwa:</p>
        
        <div class="ml-6 space-y-1.5 py-1 text-sm">
          <div class="grid grid-cols-3">
            <span class="font-semibold text-slate-800">Nama Lengkap</span>
            <span class="col-span-2 font-bold uppercase">: ${escapeHtml(data.nama)}</span>
          </div>
          <div class="grid grid-cols-3">
            <span class="font-semibold text-slate-800">NIK</span>
            <span class="col-span-2">: ${escapeHtml(data.nik)}</span>
          </div>
          <div class="grid grid-cols-3">
            <span class="font-semibold text-slate-800">Nomor WhatsApp</span>
            <span class="col-span-2">: ${escapeHtml(data.whatsapp)}</span>
          </div>
          <div class="grid grid-cols-3">
            <span class="font-semibold text-slate-800">Domisili</span>
            <span class="col-span-2">: ${escapeHtml(domisiliText)}</span>
          </div>
          <div class="grid grid-cols-3">
            <span class="font-semibold text-slate-800">Lampiran Berkas</span>
            <span class="col-span-2 italic">: ${escapeHtml(data.berkasName)}</span>
          </div>
        </div>

        <p class="text-sm">${escapeHtml(letterInfo.perihal)}</p>
        <p class="text-sm"><span class="font-semibold">Maksud / Keperluan:</span> ${escapeHtml(data.keperluan)}</p>
        
        <p class="text-sm">Demikian surat keterangan ini dibuat dengan sebenar-benarnya untuk dapat dipergunakan sebagaimana mestinya oleh pihak berkepentingan.</p>
      </div>

      <div class="grid grid-cols-2 text-sm text-slate-900 pt-4">
        <div></div>

        <div class="text-center flex flex-col items-center justify-between">
          <div>
            <p>Batualu Selatan, ${escapeHtml(dateFormatted)}</p>
            <p class="font-semibold">Kepala Lembang Batualu Selatan</p>
          </div>

          <div class="h-24"></div>

          <div>
            <p class="font-bold underline uppercase">Pradyan Rizky Londong Allo</p>
            <p class="text-xs text-slate-700">NIP. 19780512 200502 2 004</p>
          </div>
        </div>
      </div>
    </div>
  `;
}

/* ==========================================================================
   4B. GRAFIK DATA SOSIAL BUDAYA 2026 (DEMOGRAFI UMUR & PENDIDIKAN)
   ========================================================================== */
function initSocialDataCharts() {
  const isDark = document.documentElement.classList.contains('dark');
  const textColor = isDark ? '#cbd5e1' : '#334155';
  const gridColor = isDark ? 'rgba(148, 163, 184, 0.12)' : 'rgba(148, 163, 184, 0.25)';

  const ageCanvas = document.getElementById('ageChart');
  if (ageCanvas) {
    window.ageChartInstance = new Chart(ageCanvas, {
      type: 'bar',
      data: {
        labels: ['0-23 Bln', '24-50 Bln', '5-6 Thn', '7-12 Thn', '13-15 Thn', '16-18 Thn', '19-45 Thn', '46-59 Thn', '>=60 Thn', '>=70 Thn'],
        datasets: [{
          label: 'Jumlah Jiwa',
          data: [13, 66, 40, 163, 87, 128, 705, 313, 165, 119],
          backgroundColor: '#10b981',
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: ctx => ` ${ctx.parsed.y} Jiwa`
            }
          }
        },
        scales: {
          x: {
            ticks: { color: textColor, font: { size: 10 } },
            grid: { display: false }
          },
          y: {
            beginAtZero: true,
            ticks: { color: textColor, font: { size: 10 } },
            grid: { color: gridColor }
          }
        }
      }
    });
  }

  const eduCanvas = document.getElementById('educationChart');
  if (eduCanvas) {
    window.educationChartInstance = new Chart(eduCanvas, {
      type: 'bar',
      data: {
        labels: ['Tidak Tamat SD', 'Tamat SD', 'Tamat SLTP', 'Tamat SLTA', 'Akademi/PT'],
        datasets: [
          {
            label: 'Laki-Laki (L)',
            data: [266, 122, 82, 389, 106],
            backgroundColor: '#0284c7',
            borderRadius: 5
          },
          {
            label: 'Perempuan (P)',
            data: [244, 133, 73, 378, 114],
            backgroundColor: '#10b981',
            borderRadius: 5
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: textColor, font: { size: 11 } }
          }
        },
        scales: {
          x: {
            ticks: { color: textColor, font: { size: 10 } },
            grid: { display: false }
          },
          y: {
            beginAtZero: true,
            ticks: { color: textColor, font: { size: 10 } },
            grid: { color: gridColor }
          }
        }
      }
    });
  }
}

/* ==========================================================================
   5. TRANSPARANSI APBD DESA (CHART.JS)
   ========================================================================== */
function initApbdChart() {
  const chartCanvas = document.getElementById('apbdChart');
  if (!chartCanvas) return;

  const isDarkMode = document.documentElement.classList.contains('dark');
  const textColor = isDarkMode ? '#cbd5e1' : '#334155';

  const dataAlokasi = {
    labels: [
      'Penyelenggaraan Pemerintahan (Rp 450 Jt)',
      'Pelaksanaan Pembangunan (Rp 650 Jt)',
      'Pembinaan Kemasyarakatan (Rp 180 Jt)',
      'Pemberdayaan Masyarakat (Rp 150 Jt)',
      'Penanggulangan Bencana & Mendesak (Rp 75 Jt)'
    ],
    datasets: [{
      label: 'Alokasi APBD Lembang 2026',
      data: [450, 650, 180, 150, 75],
      backgroundColor: [
        '#059669',
        '#10b981',
        '#d97706',
        '#0284c7',
        '#dc2626'
      ],
      hoverOffset: 6,
      borderWidth: 2,
      borderColor: isDarkMode ? '#1e293b' : '#ffffff'
    }]
  };

  const config = {
    type: 'doughnut',
    data: dataAlokasi,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            color: textColor,
            font: {
              family: "'Plus Jakarta Sans', sans-serif",
              size: 11
            },
            padding: 12
          }
        },
        tooltip: {
          callbacks: {
            label: function (context) {
              const value = context.parsed;
              const total = 1505;
              const percentage = ((value / total) * 100).toFixed(1);
              return ' Rp ' + value + '.000.000 (' + percentage + '%)';
            }
          }
        }
      },
      cutout: '60%'
    }
  };

  window.apbdChartInstance = new Chart(chartCanvas, config);
}

function updateChartTheme(isDark) {
  const textColor = isDark ? '#cbd5e1' : '#334155';
  const borderColor = isDark ? '#1e293b' : '#ffffff';
  const gridColor = isDark ? 'rgba(148, 163, 184, 0.12)' : 'rgba(148, 163, 184, 0.25)';

  if (window.apbdChartInstance) {
    window.apbdChartInstance.options.plugins.legend.labels.color = textColor;
    window.apbdChartInstance.data.datasets[0].borderColor = borderColor;
    window.apbdChartInstance.update();
  }

  [window.ageChartInstance, window.educationChartInstance].forEach(chart => {
    if (!chart) return;
    if (chart.options.plugins && chart.options.plugins.legend && chart.options.plugins.legend.labels) {
      chart.options.plugins.legend.labels.color = textColor;
    }
    if (chart.options.scales && chart.options.scales.x) {
      chart.options.scales.x.ticks.color = textColor;
    }
    if (chart.options.scales && chart.options.scales.y) {
      chart.options.scales.y.ticks.color = textColor;
      chart.options.scales.y.grid.color = gridColor;
    }
    chart.update();
  });
}

/* ==========================================================================
   6. KONTROL HERO IMAGE CAROUSEL
   ========================================================================== */
async function initHeroCarousel() {
  const bgContainer = document.getElementById('heroBgCarousel');
  const cardContainer = document.getElementById('heroCardCarousel');
  const dotsContainer = document.getElementById('heroCarouselDots');
  const prevBtn = document.getElementById('heroPrevBtn');
  const nextBtn = document.getElementById('heroNextBtn');
  const toggleBtn = document.getElementById('toggleHeroCarouselBtn');
  const toggleIcon = document.getElementById('toggleHeroCarouselIcon');
  const toggleText = document.getElementById('toggleHeroCarouselText');
  const slideBadge = document.getElementById('heroSlideBadge');
  const slideTitle = document.getElementById('heroSlideTitle');
  const slideDesc = document.getElementById('heroSlideDesc');
  const slideCounter = document.getElementById('heroSlideCounter');

  if (!cardContainer) return;

  let bgSlides = document.querySelectorAll('.hero-bg-slide');
  let cardSlides = document.querySelectorAll('.hero-card-slide');
  let dots = document.querySelectorAll('.hero-dot');

  if (cardSlides.length === 0) return;

  let slidesMeta = [
    {
      badge: 'Pesona Alam',
      title: 'Panorama Lembang Batualu Selatan',
      desc: 'Hamparan sawah terasering dan pegunungan sejuk Tana Toraja.'
    },
    {
      badge: 'Pembangunan Lembang',
      title: 'Peningkatan Infrastruktur Jalan',
      desc: 'Pembangunan akses jalan lembang untuk mobilitas dan ekonomi warga.'
    },
    {
      badge: 'Pelayanan Sosial',
      title: 'Penyaluran Bantuan Masyarakat',
      desc: 'Distribusi bantuan pangan langsung bersama warga Batualu Selatan.'
    }
  ];

  let currentIndex = 0;
  let isPlaying = true;
  let intervalId = null;

  function showSlide(index) {
    if (cardSlides.length === 0) return;
    currentIndex = (index + cardSlides.length) % cardSlides.length;

    bgSlides.forEach((img, idx) => {
      img.classList.toggle('opacity-100', idx === currentIndex);
      img.classList.toggle('opacity-0', idx !== currentIndex);
    });

    cardSlides.forEach((img, idx) => {
      img.classList.toggle('opacity-100', idx === currentIndex);
      img.classList.toggle('opacity-0', idx !== currentIndex);
    });

    dots.forEach((dot, idx) => {
      if (idx === currentIndex) {
        dot.className = 'hero-dot w-5 h-2 rounded-full bg-emerald-400 transition-all';
      } else {
        dot.className = 'hero-dot w-2 h-2 rounded-full bg-white/40 hover:bg-white/70 transition-all';
      }
    });

    const meta = slidesMeta[currentIndex] || slidesMeta[0];
    if (slideBadge) {
      slideBadge.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-emerald-300"></span> ${escapeHtml(meta.badge)}`;
    }
    if (slideTitle) slideTitle.textContent = meta.title;
    if (slideDesc) slideDesc.textContent = meta.desc;
    if (slideCounter) slideCounter.textContent = `${currentIndex + 1}/${cardSlides.length}`;
  }

  function startAutoSlide() {
    stopAutoSlide();
    intervalId = setInterval(() => {
      showSlide(currentIndex + 1);
    }, 5000);
  }

  function stopAutoSlide() {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }

  function bindDotEvents() {
    dots.forEach(dot => {
      dot.addEventListener('click', () => {
        const targetIdx = Number(dot.getAttribute('data-slide'));
        if (!Number.isNaN(targetIdx)) {
          showSlide(targetIdx);
          if (isPlaying) startAutoSlide();
        }
      });
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      showSlide(currentIndex - 1);
      if (isPlaying) startAutoSlide();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      showSlide(currentIndex + 1);
      if (isPlaying) startAutoSlide();
    });
  }

  bindDotEvents();

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      if (isPlaying) {
        stopAutoSlide();
        isPlaying = false;
        if (toggleIcon) toggleIcon.className = 'fas fa-play text-[11px] text-emerald-400';
        if (toggleText) toggleText.textContent = 'Putar Slide';
      } else {
        isPlaying = true;
        startAutoSlide();
        if (toggleIcon) toggleIcon.className = 'fas fa-pause text-[11px] text-emerald-400';
        if (toggleText) toggleText.textContent = 'Jeda Slide';
      }
    });
  }

  showSlide(0);
  startAutoSlide();

  // Muat foto dari folder 02_Galeri Google Drive jika tersedia
  if (window.LembangMediaAPI) {
    const galeriResult = await window.LembangMediaAPI.fetchGaleri();
    const drivePhotos = (galeriResult.source === 'gas' && Array.isArray(galeriResult.items))
      ? galeriResult.items.slice(0, 6)
      : [];

    if (drivePhotos.length > 0 && bgContainer && dotsContainer) {
      bgContainer.innerHTML = drivePhotos.map((item, idx) => `
        <img src="${escapeHtml(item.imageUrl)}" alt="${escapeHtml(item.title)}" class="hero-bg-slide absolute inset-0 w-full h-full object-cover filter brightness-[0.45] contrast-[1.08] scale-105 ${idx === 0 ? 'opacity-100' : 'opacity-0'} transition-opacity duration-700">
      `).join('');

      cardContainer.querySelectorAll('.hero-card-slide').forEach(el => el.remove());
      const firstChild = cardContainer.firstChild;
      drivePhotos.forEach((item, idx) => {
        const img = document.createElement('img');
        img.src = item.imageUrl;
        img.alt = item.title || 'Dokumentasi Lembang Batualu Selatan';
        img.className = `hero-card-slide absolute inset-0 w-full h-full object-cover ${idx === 0 ? 'opacity-100' : 'opacity-0'} transition-opacity duration-700`;
        cardContainer.insertBefore(img, firstChild);
      });

      dotsContainer.innerHTML = drivePhotos.map((_, idx) => `
        <button type="button" data-slide="${idx}" aria-label="Slide ${idx + 1}" class="hero-dot ${idx === 0 ? 'w-5 h-2 bg-emerald-400' : 'w-2 h-2 bg-white/40 hover:bg-white/70'} rounded-full transition-all"></button>
      `).join('');

      slidesMeta = drivePhotos.map(item => ({
        badge: item.category || 'Galeri Lembang',
        title: item.title || 'Dokumentasi Kegiatan Lembang',
        desc: item.description || 'Dokumentasi resmi Lembang Batualu Selatan.'
      }));

      bgSlides = document.querySelectorAll('.hero-bg-slide');
      cardSlides = document.querySelectorAll('.hero-card-slide');
      dots = document.querySelectorAll('.hero-dot');
      bindDotEvents();
      showSlide(0);
    }
  }
}

/* ==========================================================================
   8. BERITA TERBARU & SKELETON HANDOFF HELPERS
   ========================================================================== */
window.LembangUIHelpers = {
  renderBeritaSkeletonCards(count = 3) {
    return Array.from({ length: count }).map(() => `
      <div class="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700/80 shadow-md flex flex-col">
        <div class="h-48 skeleton-box"></div>
        <div class="p-5 space-y-3 flex-1">
          <div class="h-3 w-28 rounded skeleton-box"></div>
          <div class="h-5 w-full rounded skeleton-box"></div>
          <div class="h-4 w-5/6 rounded skeleton-box"></div>
          <div class="pt-4 mt-4 border-t border-slate-100 dark:border-slate-700 flex justify-between">
            <div class="h-3 w-24 rounded skeleton-box"></div>
            <div class="h-3 w-20 rounded skeleton-box"></div>
          </div>
        </div>
      </div>
    `).join('');
  },
  renderGaleriSkeletonCards(count = 6) {
    return Array.from({ length: count }).map(() => `
      <div class="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col">
        <div class="h-56 skeleton-box"></div>
        <div class="p-4 space-y-2.5">
          <div class="h-4 w-3/4 rounded skeleton-box"></div>
          <div class="h-3 w-full rounded skeleton-box"></div>
          <div class="h-3 w-24 rounded skeleton-box mt-2"></div>
        </div>
      </div>
    `).join('');
  },
  renderArticleDetailSkeleton() {
    return `
      <div class="h-64 sm:h-96 skeleton-box"></div>
      <div class="p-6 sm:p-10 space-y-4">
        <div class="flex gap-4">
          <div class="h-3 w-28 rounded skeleton-box"></div>
          <div class="h-3 w-32 rounded skeleton-box"></div>
        </div>
        <div class="h-8 w-4/5 rounded skeleton-box"></div>
        <div class="space-y-2.5 pt-4">
          <div class="h-4 w-full rounded skeleton-box"></div>
          <div class="h-4 w-full rounded skeleton-box"></div>
          <div class="h-4 w-5/6 rounded skeleton-box"></div>
          <div class="h-4 w-2/3 rounded skeleton-box"></div>
        </div>
      </div>
    `;
  }
};

async function initHomeBeritaSection() {
  const container = document.getElementById('homeBeritaGrid');
  if (!container || !window.LembangMediaAPI) return;

  container.innerHTML = window.LembangUIHelpers.renderBeritaSkeletonCards(2);

  const result = await window.LembangMediaAPI.fetchBeritaList();
  const articles = (result.items || []).slice(0, 2);

  if (articles.length === 0) {
    container.innerHTML = `
      <div class="md:col-span-2 bg-white dark:bg-slate-800 rounded-2xl p-8 text-center border border-slate-200 dark:border-slate-700 text-sm text-slate-500 handoff-enter">
        Belum ada berita terbaru yang dipublikasikan.
      </div>
    `;
    return;
  }

  container.innerHTML = articles.map((item) => {
    const slugUrl = `detail-berita.html?slug=${encodeURIComponent(item.slug)}`;
    const imgSrc = item.imageUrl || 'assets/images/hero-panorama.jpg';
    const badgeColor = item.kategori && item.kategori.toLowerCase().includes('ekonomi')
      ? 'bg-amber-600'
      : 'bg-emerald-600';

    return `
      <article class="handoff-enter bg-white dark:bg-slate-800 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700/80 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col">
        <a href="${slugUrl}" class="h-48 overflow-hidden relative block">
          <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(item.judul)}" class="w-full h-full object-cover hover:scale-105 transition duration-300" loading="lazy">
          <span class="absolute top-3 left-3 ${badgeColor} text-white text-[11px] font-bold px-2.5 py-1 rounded-md">${escapeHtml(item.kategori || 'Berita')}</span>
        </a>
        <div class="p-5 flex-1 flex flex-col justify-between">
          <div>
            <p class="text-xs text-slate-400 mb-2"><i class="far fa-calendar-alt mr-1"></i> ${escapeHtml(item.tanggal || '')}</p>
            <h3 class="text-base font-bold text-slate-900 dark:text-white hover:text-emerald-600 transition">
              <a href="${slugUrl}">${escapeHtml(item.judul)}</a>
            </h3>
            <p class="text-xs text-slate-600 dark:text-slate-300 mt-2 line-clamp-2">
              ${escapeHtml(item.ringkasan || '')}
            </p>
          </div>
          <div class="pt-4 mt-4 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between text-xs">
            <span class="text-slate-500">Oleh: ${escapeHtml(item.penulis || 'Humas Lembang')}</span>
            <a href="${slugUrl}" class="text-emerald-600 font-semibold hover:underline">Selengkapnya &rarr;</a>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

/* ==========================================================================
   9. CAROUSEL GALERI BESAR ANTARA BERITA & PROFIL (02_Galeri DRIVE + FALLBACK)
   ========================================================================== */
async function initGalleryShowcaseCarousel() {
  const slidesContainer = document.getElementById('galeriShowcaseSlides');
  const dotsContainer = document.getElementById('galeriShowcaseDots');
  const prevBtn = document.getElementById('galeriPrevBtn');
  const nextBtn = document.getElementById('galeriNextBtn');
  const toggleBtn = document.getElementById('toggleGaleriShowcaseBtn');
  const toggleIcon = document.getElementById('toggleGaleriShowcaseIcon');
  const toggleText = document.getElementById('toggleGaleriShowcaseText');
  const slideBadge = document.getElementById('galeriShowcaseBadge');
  const slideTitle = document.getElementById('galeriShowcaseTitle');
  const slideDesc = document.getElementById('galeriShowcaseDesc');
  const slideCounter = document.getElementById('galeriShowcaseCounter');

  if (!slidesContainer) return;

  let slides = document.querySelectorAll('.galeri-showcase-slide');
  let dots = document.querySelectorAll('.galeri-dot');
  if (slides.length === 0) return;

  let slidesMeta = [
    {
      badge: 'Alam & Budaya',
      title: 'Panorama Alam & Persawahan Batualu Selatan',
      desc: 'Pemandangan hamparan hijau perbukitan, kabut pagi, dan persawahan warga Lembang Batualu Selatan.'
    },
    {
      badge: 'Pembangunan',
      title: 'Pembangunan & Peningkatan Jalan Lembang',
      desc: 'Pengerjaan peningkatan akses jalan poros dusun untuk memperlancar mobilitas hasil pertanian warga.'
    },
    {
      badge: 'Sosial & Kesejahteraan',
      title: 'Penyaluran Bantuan Pangan Masyarakat',
      desc: 'Kepala Lembang bersama perangkat menyalurkan bantuan pangan beras dan minyak goreng kepada warga penerima manfaat.'
    }
  ];

  let currentIndex = 0;
  let isPlaying = true;
  let intervalId = null;

  function showSlide(index) {
    if (slides.length === 0) return;
    currentIndex = (index + slides.length) % slides.length;

    slides.forEach((img, idx) => {
      img.classList.toggle('opacity-100', idx === currentIndex);
      img.classList.toggle('opacity-0', idx !== currentIndex);
    });

    dots.forEach((dot, idx) => {
      if (idx === currentIndex) {
        dot.className = 'galeri-dot w-6 h-2 rounded-full bg-emerald-400 transition-all';
      } else {
        dot.className = 'galeri-dot w-2 h-2 rounded-full bg-white/40 hover:bg-white/70 transition-all';
      }
    });

    const meta = slidesMeta[currentIndex] || slidesMeta[0];
    if (slideBadge) {
      slideBadge.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-emerald-300"></span> ${escapeHtml(meta.badge)}`;
    }
    if (slideTitle) slideTitle.textContent = meta.title;
    if (slideDesc) slideDesc.textContent = meta.desc;
    if (slideCounter) slideCounter.textContent = `${currentIndex + 1}/${slides.length}`;
  }

  function startAutoSlide() {
    stopAutoSlide();
    intervalId = setInterval(() => {
      showSlide(currentIndex + 1);
    }, 5000);
  }

  function stopAutoSlide() {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }

  function bindDotEvents() {
    dots.forEach(dot => {
      dot.addEventListener('click', () => {
        const targetIdx = Number(dot.getAttribute('data-slide'));
        if (!Number.isNaN(targetIdx)) {
          showSlide(targetIdx);
          if (isPlaying) startAutoSlide();
        }
      });
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      showSlide(currentIndex - 1);
      if (isPlaying) startAutoSlide();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      showSlide(currentIndex + 1);
      if (isPlaying) startAutoSlide();
    });
  }

  bindDotEvents();

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      if (isPlaying) {
        stopAutoSlide();
        isPlaying = false;
        if (toggleIcon) toggleIcon.className = 'fas fa-play text-[11px] text-emerald-400';
        if (toggleText) toggleText.textContent = 'Putar Slide';
      } else {
        isPlaying = true;
        startAutoSlide();
        if (toggleIcon) toggleIcon.className = 'fas fa-pause text-[11px] text-emerald-400';
        if (toggleText) toggleText.textContent = 'Jeda Slide';
      }
    });
  }

  showSlide(0);
  startAutoSlide();

  // Ambil foto dari folder 02_Galeri Google Drive; jika kosong atau gagal, pertahankan 3 foto lokal bawaan
  if (window.LembangMediaAPI) {
    const galeriResult = await window.LembangMediaAPI.fetchGaleri();
    const drivePhotos = (galeriResult.source === 'gas' && Array.isArray(galeriResult.items))
      ? galeriResult.items.slice(0, 10)
      : [];

    if (drivePhotos.length > 0 && dotsContainer) {
      slidesContainer.querySelectorAll('.galeri-showcase-slide').forEach(el => el.remove());
      const anchorNode = slidesContainer.firstChild;

      drivePhotos.forEach((item, idx) => {
        const img = document.createElement('img');
        img.src = item.imageUrl;
        img.alt = item.title || 'Dokumentasi Galeri Lembang';
        img.className = `galeri-showcase-slide absolute inset-0 w-full h-full object-cover ${idx === 0 ? 'opacity-100' : 'opacity-0'} transition-opacity duration-700`;
        slidesContainer.insertBefore(img, anchorNode);
      });

      dotsContainer.innerHTML = drivePhotos.map((_, idx) => `
        <button type="button" data-slide="${idx}" aria-label="Slide ${idx + 1}" class="galeri-dot ${idx === 0 ? 'w-6 h-2 bg-emerald-400' : 'w-2 h-2 bg-white/40 hover:bg-white/70'} rounded-full transition-all"></button>
      `).join('');

      slidesMeta = drivePhotos.map(item => ({
        badge: item.category || 'Galeri Lembang',
        title: item.title || 'Dokumentasi Kegiatan Lembang',
        desc: item.description || 'Dokumentasi resmi kegiatan Pemerintah Lembang Batualu Selatan.'
      }));

      slides = document.querySelectorAll('.galeri-showcase-slide');
      dots = document.querySelectorAll('.galeri-dot');
      bindDotEvents();
      showSlide(0);
    }
  }
}

/* ==========================================================================
   10. PRATINJAU MINI BERKAS UPLOAD (KTP, KK, PENDUKUNG)
   ========================================================================== */
function initFileUploadPreviews() {
  const mappings = [
    { inputId: 'berkasKtp', previewId: 'previewBerkasKtp' },
    { inputId: 'berkasKk', previewId: 'previewBerkasKk' },
    { inputId: 'berkasLain', previewId: 'previewBerkasLain' }
  ];

  function formatFileSize(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  mappings.forEach(({ inputId, previewId }) => {
    const inputEl = document.getElementById(inputId);
    const previewEl = document.getElementById(previewId);
    if (!inputEl || !previewEl) return;

    inputEl.addEventListener('change', () => {
      const file = inputEl.files && inputEl.files[0];
      if (!file) {
        previewEl.classList.add('hidden');
        previewEl.innerHTML = '';
        return;
      }

      const sizeText = formatFileSize(file.size);
      const isImage = file.type && file.type.startsWith('image/');

      if (isImage) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          previewEl.classList.remove('hidden');
          previewEl.innerHTML = `
            <div class="handoff-enter flex items-center gap-3 p-2 rounded-xl bg-slate-100 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700">
              <img src="${ev.target.result}" alt="Pratinjau berkas" class="w-12 h-12 rounded-lg object-cover border border-slate-300 dark:border-slate-600 shrink-0">
              <div class="min-w-0 flex-1">
                <p class="text-[11px] font-semibold text-slate-800 dark:text-slate-200 truncate">${escapeHtml(file.name)}</p>
                <p class="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium"><i class="fas fa-check-circle mr-1"></i>Siap diunggah (${escapeHtml(sizeText)})</p>
              </div>
            </div>
          `;
        };
        reader.readAsDataURL(file);
      } else {
        previewEl.classList.remove('hidden');
        previewEl.innerHTML = `
          <div class="handoff-enter flex items-center gap-3 p-2 rounded-xl bg-slate-100 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700">
            <div class="w-12 h-12 rounded-lg bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
              <i class="fas fa-file-pdf text-xl"></i>
            </div>
            <div class="min-w-0 flex-1">
              <p class="text-[11px] font-semibold text-slate-800 dark:text-slate-200 truncate">${escapeHtml(file.name)}</p>
              <p class="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium"><i class="fas fa-check-circle mr-1"></i>Dokumen siap (${escapeHtml(sizeText)})</p>
            </div>
          </div>
        `;
      }
    });
  });
}

/* ==========================================================================
   11. TOMBOL MELAYANG KEMBALI KE ATAS (BACK TO TOP)
   ========================================================================== */
function initBackToTopButton() {
  if (document.getElementById('backToTopBtn')) return;

  const btn = document.createElement('button');
  btn.id = 'backToTopBtn';
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Kembali ke Atas');
  btn.className = 'fixed bottom-6 right-6 z-40 w-11 h-11 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/30 flex items-center justify-center opacity-0 translate-y-3 pointer-events-none focus:outline-none';
  btn.innerHTML = '<i class="fas fa-arrow-up text-sm"></i>';
  document.body.appendChild(btn);

  function toggleVisibility() {
    if (window.scrollY > 420) {
      btn.classList.remove('opacity-0', 'translate-y-3', 'pointer-events-none');
      btn.classList.add('opacity-100', 'translate-y-0');
    } else {
      btn.classList.add('opacity-0', 'translate-y-3', 'pointer-events-none');
      btn.classList.remove('opacity-100', 'translate-y-0');
    }
  }

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  window.addEventListener('scroll', toggleVisibility, { passive: true });
  toggleVisibility();
}

/* ==========================================================================
   12. SCROLL REVEAL HALUS (INTERSECTION OBSERVER)
   ========================================================================== */
function initScrollReveal() {
  const targets = document.querySelectorAll('main section:not(#beranda), .stat-card');
  if (targets.length === 0) return;

  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

  targets.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95) {
      el.classList.add('scroll-reveal', 'is-revealed');
    } else {
      el.classList.add('scroll-reveal');
      observer.observe(el);
    }
  });
}
