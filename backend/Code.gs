/**
 * ============================================================================
 * BACKEND GOOGLE APPS SCRIPT - PLATFORM LEMBANG DIGITAL
 * ============================================================================
 * Deploy sebagai Web App:
 * - Execute as: Me (Akun Pusat Lembang Digital)
 * - Who has access: Anyone
 *
 * Jangan menaruh kredensial/API key Google di kode frontend.
 * Seluruh akses Drive & Sheets diproses aman melalui endpoint Web App ini.
 */

const CONFIG = {
  ROOT_FOLDER_NAME: 'Lembang Digital',
  DEFAULT_LEMBANG_NAME: 'Lembang Batualu Selatan',
  // Daftar email Google perangkat lembang yang diberi akses Editor ke 01_Persuratan
  STAFF_EMAILS: {
    'Lembang Batualu Selatan': [
      // 'sekretaris.batualuselatan@gmail.com',
      // 'kaurumum.batualuselatan@gmail.com'
    ]
  },
  STATUS_OPTIONS: ['Menunggu Verifikasi', 'Diproses', 'Selesai', 'Ditolak']
};

/**
 * Jalankan fungsi ini satu kali secara manual dari editor Apps Script
 * untuk menginisialisasi struktur folder Drive dan Google Sheet Master.
 */
function initialSetup() {
  const workspace = ensureLembangWorkspace_(CONFIG.DEFAULT_LEMBANG_NAME);
  ensurePersuratanSheet_(workspace.folders.persuratan, CONFIG.DEFAULT_LEMBANG_NAME);
  ensureBeritaSheet_(workspace.folders.berita, CONFIG.DEFAULT_LEMBANG_NAME);
  Logger.log('Setup selesai untuk: ' + CONFIG.DEFAULT_LEMBANG_NAME);
  Logger.log('Folder 01_Persuratan: ' + workspace.folders.persuratan.getUrl());
  Logger.log('Folder 02_Galeri: ' + workspace.folders.galeri.getUrl());
  Logger.log('Folder 03_Berita: ' + workspace.folders.berita.getUrl());
}

/**
 * Endpoint GET untuk Galeri, Berita, dan Health Check.
 * Contoh:
 * - ?action=galeri&lembangName=Lembang%20Batualu%20Selatan
 * - ?action=berita&lembangName=Lembang%20Batualu%20Selatan
 * - ?action=berita&slug=musrenbanglem-tahun-anggaran-2027
 */
function doGet(e) {
  try {
    const params = (e && e.parameter) ? e.parameter : {};
    const action = (params.action || 'health').toLowerCase();
    const lembangName = sanitizeFolderName_(params.lembangName || CONFIG.DEFAULT_LEMBANG_NAME);

    if (action === 'galeri') {
      const data = getGaleriData_(lembangName);
      return jsonResponse_({ status: 'success', lembangName: lembangName, items: data });
    }

    if (action === 'berita') {
      const slug = params.slug ? String(params.slug).trim() : '';
      const data = getBeritaData_(lembangName, slug);
      return jsonResponse_({ status: 'success', lembangName: lembangName, ...data });
    }

    return jsonResponse_({
      status: 'ok',
      service: 'Lembang Digital GAS Backend',
      lembangName: lembangName,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    return jsonResponse_({ status: 'error', message: err.message || String(err) });
  }
}

/**
 * Endpoint POST untuk Pengajuan Layanan Administrasi Surat Digital.
 * Menerima payload JSON (dikirim dengan Content-Type: text/plain;charset=utf-8).
 */
function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({ status: 'error', message: 'Payload request kosong.' });
    }

    const payload = JSON.parse(e.postData.contents);
    const lembangName = sanitizeFolderName_(payload.lembangName || CONFIG.DEFAULT_LEMBANG_NAME);

    const nik = String(payload.nik || '').replace(/[^0-9]/g, '');
    const nama = String(payload.nama || '').trim();
    const whatsapp = String(payload.whatsapp || '').trim();
    const dusun = String(payload.dusun || lembangName).trim();
    const jenisSurat = String(payload.jenisSurat || 'Lainnya').trim();
    const judulSurat = String(payload.judulSurat || jenisSurat).trim();
    const perihal = String(payload.perihal || 'Menerangkan kelengkapan data administrasi kependudukan di wilayah Lembang Batualu Selatan.').trim();
    const keperluan = String(payload.keperluan || 'Keperluan administrasi kependudukan pemohon.').trim();
    const noRegistrasi = String(payload.noRegistrasi || generateNoReg_()).trim();

    if (!nik || !nama || !whatsapp || !jenisSurat) {
      return jsonResponse_({ status: 'error', message: 'Data wajib (NIK, Nama, WhatsApp, Jenis Surat) belum lengkap.' });
    }

    const workspace = ensureLembangWorkspace_(lembangName);
    const persuratanFolder = workspace.folders.persuratan;

    // Hierarki: 01_Persuratan / [NIK] - [Nama Lengkap Warga] / [Jenis Surat] / YYYY-MM-DD_[NamaFileAsli]
    const wargaFolderName = sanitizeFolderName_(nik + ' - ' + nama);
    const wargaFolder = getOrCreateSubfolder_(persuratanFolder, wargaFolderName);
    const jenisFolderName = sanitizeFolderName_(jenisSurat + (judulSurat !== jenisSurat ? ' - ' + judulSurat : ''));
    const suratFolder = getOrCreateSubfolder_(wargaFolder, jenisFolderName);

    let savedFileUrl = '';
    const savedFileUrls = [];
    const datePrefix = Utilities.formatDate(new Date(), 'Asia/Makassar', 'yyyy-MM-dd');
    let lampiranName = String(payload.lampiranLabel || '').trim() || 'KTP Elektronik, Kartu Keluarga (KK)';

    // Simpan multi-file terpisah (KTP, KK, Pendukung) atau fallback single file
    const incomingFiles = Array.isArray(payload.files) && payload.files.length > 0
      ? payload.files
      : (payload.file ? [Object.assign({ label: 'Berkas' }, payload.file)] : []);

    incomingFiles.forEach(function (f) {
      if (!f || !f.base64 || !f.name) return;
      const labelPrefix = f.label ? sanitizeFileName_(f.label) + '_' : '';
      const safeFileName = datePrefix + '_' + labelPrefix + sanitizeFileName_(f.name);
      const bytes = Utilities.base64Decode(f.base64);
      const mimeType = f.mimeType || 'application/octet-stream';
      const blob = Utilities.newBlob(bytes, mimeType, safeFileName);
      const savedFile = suratFolder.createFile(blob);
      const url = savedFile.getUrl();
      savedFileUrls.push(url);
      if (!savedFileUrl) savedFileUrl = url;
    });

    // Generate & simpan file PDF Surat Resmi (A4, Times New Roman) ke folder warga
    let savedPdfUrl = '';
    try {
      const pdfFile = createLetterPdfInFolder_(suratFolder, {
        datePrefix: datePrefix,
        lembangName: lembangName,
        nik: nik,
        nama: nama,
        whatsapp: whatsapp,
        dusun: dusun,
        jenisSurat: jenisSurat,
        judulSurat: judulSurat,
        perihal: perihal,
        keperluan: keperluan,
        lampiranName: lampiranName
      });
      savedPdfUrl = pdfFile.getUrl();
    } catch (pdfErr) {
      Logger.log('Gagal membuat PDF surat: ' + pdfErr.message);
    }

    // Catat ke Google Sheet Master Monitoring_Persuratan_[NamaLembang]
    const sheet = ensurePersuratanSheet_(persuratanFolder, lembangName);
    const timestamp = Utilities.formatDate(new Date(), 'Asia/Makassar', 'yyyy-MM-dd HH:mm:ss');
    const waNormalized = normalizeWhatsApp_(whatsapp);

    const nextRow = sheet.getLastRow() + 1;
    const rowValues = [
      timestamp,
      noRegistrasi,
      "'" + nik,
      nama,
      "'" + waNormalized,
      dusun,
      judulSurat,
      suratFolder.getUrl(),
      'Menunggu Verifikasi',
      ''
    ];

    sheet.getRange(nextRow, 1, 1, rowValues.length).setValues([rowValues]);

    // Pasang Data Validation dropdown pada kolom Status_Progress (Kolom I / ke-9)
    const statusRule = SpreadsheetApp.newDataValidation()
      .requireValueInList(CONFIG.STATUS_OPTIONS, true)
      .setAllowInvalid(false)
      .build();
    sheet.getRange(nextRow, 9).setDataValidation(statusRule);

    // Pasang rumus otomatis Link_Notif_WA (Kolom J / ke-10)
    const waFormula =
      '=HYPERLINK("https://wa.me/" & REGEXREPLACE(E' + nextRow + ',"[^0-9]","") & ' +
      '"?text=" & ENCODEURL("Halo " & D' + nextRow + ' & ", pengajuan surat " & G' + nextRow +
      ' & " (No. Reg: " & B' + nextRow + ' & ") di ' + lembangName +
      ' saat ini berstatus: *" & I' + nextRow + ' & "*. Terima kasih."), "Kirim WA Notif")';
    sheet.getRange(nextRow, 10).setFormula(waFormula);

    return jsonResponse_({
      status: 'success',
      noRegistrasi: noRegistrasi,
      folderUrl: suratFolder.getUrl(),
      fileUrl: savedFileUrl,
      pdfUrl: savedPdfUrl,
      message: 'Permohonan, berkas, dan arsip PDF surat berhasil disimpan ke sistem Lembang Digital.'
    });
  } catch (err) {
    return jsonResponse_({ status: 'error', message: err.message || String(err) });
  }
}

/* ============================================================================
 * MANAJEMEN WORKSPACE & HAK AKSES GOOGLE DRIVE
 * ============================================================================ */

function ensureLembangWorkspace_(lembangName) {
  const rootFolder = getOrCreateRootFolder_(CONFIG.ROOT_FOLDER_NAME);
  const lembangFolder = getOrCreateSubfolder_(rootFolder, lembangName);

  const persuratanFolder = getOrCreateSubfolder_(lembangFolder, '01_Persuratan');
  const galeriFolder = getOrCreateSubfolder_(lembangFolder, '02_Galeri');
  const beritaFolder = getOrCreateSubfolder_(lembangFolder, '03_Berita');

  // 01_Persuratan bersifat Restricted (Private + Editor perangkat lembang)
  persuratanFolder.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
  const staffList = CONFIG.STAFF_EMAILS[lembangName] || [];
  staffList.forEach(function (email) {
    if (email && email.indexOf('@') !== -1) {
      try {
        persuratanFolder.addEditor(email.trim());
      } catch (ignore) {}
    }
  });

  // 02_Galeri & 03_Berita bersifat Public View
  galeriFolder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  beritaFolder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  return {
    root: rootFolder,
    lembang: lembangFolder,
    folders: {
      persuratan: persuratanFolder,
      galeri: galeriFolder,
      berita: beritaFolder
    }
  };
}

function ensurePersuratanSheet_(persuratanFolder, lembangName) {
  const sheetTitle = 'Monitoring_Persuratan_' + lembangName.replace(/\s+/g, '_');
  const existing = persuratanFolder.getFilesByName(sheetTitle);
  let spreadsheet;

  if (existing.hasNext()) {
    spreadsheet = SpreadsheetApp.openById(existing.next().getId());
  } else {
    spreadsheet = SpreadsheetApp.create(sheetTitle);
    const file = DriveApp.getFileById(spreadsheet.getId());
    file.moveTo(persuratanFolder);

    const sheet = spreadsheet.getSheets()[0];
    sheet.setName('Monitoring');
    const headers = [
      'Timestamp',
      'No_Registrasi',
      'NIK',
      'Nama',
      'No_WhatsApp',
      'Dusun_RT',
      'Jenis_Surat',
      'Link_Folder_Warga',
      'Status_Progress',
      'Link_Notif_WA'
    ];
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length)
      .setFontWeight('bold')
      .setBackground('#065f46')
      .setFontColor('#ffffff');
    sheet.setFrozenRows(1);
  }

  return spreadsheet.getSheets()[0];
}

function ensureBeritaSheet_(beritaFolder, lembangName) {
  const sheetTitle = 'Data_Berita_' + lembangName.replace(/\s+/g, '_');
  const existing = beritaFolder.getFilesByName(sheetTitle);
  let spreadsheet;

  if (existing.hasNext()) {
    spreadsheet = SpreadsheetApp.openById(existing.next().getId());
  } else {
    spreadsheet = SpreadsheetApp.create(sheetTitle);
    const file = DriveApp.getFileById(spreadsheet.getId());
    file.moveTo(beritaFolder);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

    const sheet = spreadsheet.getSheets()[0];
    sheet.setName('Berita');
    const headers = [
      'Slug',
      'Judul',
      'Kategori',
      'Tanggal',
      'Penulis',
      'Ringkasan',
      'Konten',
      'File_ID_Gambar',
      'Status'
    ];
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length)
      .setFontWeight('bold')
      .setBackground('#065f46')
      .setFontColor('#ffffff');
    sheet.setFrozenRows(1);
  }

  return spreadsheet.getSheets()[0];
}

/* ============================================================================
 * PEMBACAAN DATA GALERI (02_Galeri) & BERITA (03_Berita)
 * ============================================================================ */

function getGaleriData_(lembangName) {
  const workspace = ensureLembangWorkspace_(lembangName);
  const galeriFolder = workspace.folders.galeri;
  const items = [];

  // 1. Baca file gambar langsung di root 02_Galeri
  collectImagesFromFolder_(galeriFolder, 'Kegiatan Lembang', items);

  // 2. Baca file gambar di subfolder (nama subfolder = kategori)
  const subfolders = galeriFolder.getFolders();
  while (subfolders.hasNext()) {
    const sub = subfolders.next();
    collectImagesFromFolder_(sub, sub.getName(), items);
  }

  // Urutkan terbaru lebih dulu
  items.sort(function (a, b) {
    return new Date(b.isoDate).getTime() - new Date(a.isoDate).getTime();
  });

  return items;
}

function collectImagesFromFolder_(folder, categoryName, outputList) {
  const files = folder.getFiles();
  while (files.hasNext()) {
    const file = files.next();
    const mime = file.getMimeType() || '';
    if (mime.indexOf('image/') !== 0) continue;

    // Pastikan file bisa dilihat publik
    try {
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    } catch (ignore) {}

    const fileId = file.getId();
    const rawName = file.getName().replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ');
    const created = file.getDateCreated();

    outputList.push({
      id: fileId,
      title: rawName,
      description: file.getDescription() || ('Dokumentasi ' + categoryName + ' - ' + rawName),
      category: categoryName,
      imageUrl: 'https://lh3.googleusercontent.com/d/' + fileId,
      date: Utilities.formatDate(created, 'Asia/Makassar', 'dd MMM yyyy'),
      isoDate: created.toISOString()
    });
  }
}

function getBeritaData_(lembangName, slugFilter) {
  const workspace = ensureLembangWorkspace_(lembangName);
  const beritaFolder = workspace.folders.berita;
  const sheet = ensureBeritaSheet_(beritaFolder, lembangName);
  const rows = sheet.getDataRange().getValues();

  if (rows.length <= 1) {
    return slugFilter ? { article: null, related: [] } : { items: [] };
  }

  const headers = rows[0].map(function (h) { return String(h).trim(); });
  const articles = [];

  for (var i = 1; i < rows.length; i++) {
    var row = rows[i];
    if (!row[0] && !row[1]) continue;

    var record = {};
    for (var c = 0; c < headers.length; c++) {
      record[headers[c]] = row[c];
    }

    var status = String(record.Status || 'Published').trim().toLowerCase();
    if (status !== 'published' && status !== 'tayang' && status !== '') continue;

    var fileId = String(record.File_ID_Gambar || '').trim();
    var imageUrl = fileId
      ? (fileId.indexOf('http') === 0 ? fileId : 'https://lh3.googleusercontent.com/d/' + fileId)
      : '';

    var slug = String(record.Slug || '').trim() || slugify_(String(record.Judul || 'berita-' + i));
    var tanggalFormatted = record.Tanggal instanceof Date
      ? Utilities.formatDate(record.Tanggal, 'Asia/Makassar', 'dd MMMM yyyy')
      : String(record.Tanggal || '');

    articles.push({
      slug: slug,
      judul: String(record.Judul || ''),
      kategori: String(record.Kategori || 'Umum'),
      tanggal: tanggalFormatted,
      penulis: String(record.Penulis || 'Humas Lembang'),
      ringkasan: String(record.Ringkasan || ''),
      konten: String(record.Konten || ''),
      fileId: fileId,
      imageUrl: imageUrl
    });
  }

  if (slugFilter) {
    var found = null;
    var related = [];
    articles.forEach(function (art) {
      if (art.slug === slugFilter && !found) {
        found = art;
      } else {
        related.push(art);
      }
    });
    return { article: found, related: related.slice(0, 3) };
  }

  return { items: articles };
}

/* ============================================================================
 * HELPER UTILITIES
 * ============================================================================ */

function getOrCreateRootFolder_(name) {
  const folders = DriveApp.getFoldersByName(name);
  return folders.hasNext() ? folders.next() : DriveApp.createFolder(name);
}

function getOrCreateSubfolder_(parentFolder, name) {
  const folders = parentFolder.getFoldersByName(name);
  return folders.hasNext() ? folders.next() : parentFolder.createFolder(name);
}

function sanitizeFolderName_(name) {
  return String(name).replace(/[\\/:*?"<>|]/g, '-').replace(/\s+/g, ' ').trim();
}

function sanitizeFileName_(name) {
  return String(name).replace(/[^a-zA-Z0-9._-]/g, '_');
}

function normalizeWhatsApp_(phone) {
  let digits = String(phone).replace(/[^0-9]/g, '');
  if (digits.indexOf('0') === 0) {
    digits = '62' + digits.substring(1);
  }
  return digits;
}

function generateNoReg_() {
  const now = new Date();
  const datePart = Utilities.formatDate(now, 'Asia/Makassar', 'yyyyMMdd');
  const rand = Math.floor(100 + Math.random() * 900);
  return 'REG-' + datePart + '-' + rand;
}

function slugify_(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/* ============================================================================
 * PEMBUATAN ARSIP PDF SURAT RESMI (A4, TIMES NEW ROMAN)
 * ============================================================================ */

function createLetterPdfInFolder_(suratFolder, data) {
  var tanggalIndo = formatTanggalIndo_(new Date());
  var domisiliText = (data.dusun && data.dusun !== data.lembangName)
    ? data.dusun + ', Lembang Batualu Selatan, Kec. Sangalla Selatan, Tana Toraja'
    : 'Lembang Batualu Selatan, Kec. Sangalla Selatan, Tana Toraja';
  var logoDataUri = getLogoDataUri_();
  var logoImgTag = logoDataUri
    ? '<img src="' + logoDataUri + '" style="width:64px;height:64px;object-fit:contain;">'
    : '';

  var html =
    '<!DOCTYPE html><html><head><meta charset="UTF-8">' +
    '<style>' +
    '@page { size: A4 portrait; margin: 18mm 22mm; }' +
    'body { font-family: "Times New Roman", Times, serif; color: #0f172a; font-size: 12pt; line-height: 1.5; margin: 0; padding: 0; }' +
    '.kop { border-bottom: 3px double #0f172a; padding-bottom: 10px; margin-bottom: 18px; }' +
    '.kop-table { width: 100%; border-collapse: collapse; }' +
    '.kop-logo { width: 76px; text-align: center; vertical-align: middle; }' +
    '.kop-text { text-align: center; vertical-align: middle; }' +
    '.kop-text h4 { margin: 0; font-size: 11pt; font-weight: normal; letter-spacing: 1px; text-transform: uppercase; }' +
    '.kop-text h2 { margin: 2px 0; font-size: 15pt; font-weight: bold; text-transform: uppercase; }' +
    '.kop-text p { margin: 0; font-size: 9pt; color: #334155; }' +
    '.judul { text-align: center; margin-bottom: 18px; }' +
    '.judul h3 { margin: 0; font-size: 13pt; font-weight: bold; text-decoration: underline; text-transform: uppercase; }' +
    '.judul p { margin: 4px 0 0 0; font-size: 11pt; }' +
    '.data-table { width: 100%; border-collapse: collapse; margin: 12px 0 16px 24px; }' +
    '.data-table td { padding: 3px 4px; vertical-align: top; font-size: 11.5pt; }' +
    '.label-col { width: 165px; font-weight: bold; }' +
    '.sep-col { width: 14px; }' +
    '.ttd-table { width: 100%; border-collapse: collapse; margin-top: 28px; }' +
    '.ttd-right { width: 50%; text-align: center; vertical-align: top; font-size: 11.5pt; }' +
    '</style></head><body>' +
    '<div class="kop"><table class="kop-table"><tr>' +
    '<td class="kop-logo">' + logoImgTag + '</td>' +
    '<td class="kop-text">' +
    '<h4>Pemerintah Kabupaten Tana Toraja</h4>' +
    '<h4>Kecamatan Sangalla Selatan</h4>' +
    '<h2>Pemerintah Lembang Batualu Selatan</h2>' +
    '<p>Alamat: Jl. Poros Batualu - Sangalla, Kode Pos 91881 | Surel: batualuselatan@tanatorajakab.go.id</p>' +
    '</td></tr></table></div>' +
    '<div class="judul">' +
    '<h3>' + escapeHtmlGas_(data.judulSurat) + '</h3>' +
    '<p>Nomor: ........................................</p>' +
    '</div>' +
    '<p>Yang bertanda tangan di bawah ini, Kepala Lembang Batualu Selatan, Kecamatan Sangalla Selatan, Kabupaten Tana Toraja, dengan ini menerangkan bahwa:</p>' +
    '<table class="data-table">' +
    '<tr><td class="label-col">Nama Lengkap</td><td class="sep-col">:</td><td><strong style="text-transform:uppercase;">' + escapeHtmlGas_(data.nama) + '</strong></td></tr>' +
    '<tr><td class="label-col">NIK</td><td class="sep-col">:</td><td>' + escapeHtmlGas_(data.nik) + '</td></tr>' +
    '<tr><td class="label-col">Nomor WhatsApp</td><td class="sep-col">:</td><td>' + escapeHtmlGas_(data.whatsapp) + '</td></tr>' +
    '<tr><td class="label-col">Domisili</td><td class="sep-col">:</td><td>' + escapeHtmlGas_(domisiliText) + '</td></tr>' +
    '<tr><td class="label-col">Lampiran Berkas</td><td class="sep-col">:</td><td><em>' + escapeHtmlGas_(data.lampiranName) + '</em></td></tr>' +
    '</table>' +
    '<p>' + escapeHtmlGas_(data.perihal) + '</p>' +
    '<p><strong>Maksud / Keperluan:</strong> ' + escapeHtmlGas_(data.keperluan) + '</p>' +
    '<p>Demikian surat keterangan ini dibuat dengan sebenar-benarnya untuk dapat dipergunakan sebagaimana mestinya oleh pihak berkepentingan.</p>' +
    '<table class="ttd-table"><tr>' +
    '<td style="width:50%;"></td>' +
    '<td class="ttd-right">' +
    '<p style="margin:0;">Batualu Selatan, ' + escapeHtmlGas_(tanggalIndo) + '</p>' +
    '<p style="margin:2px 0 0 0;font-weight:bold;">Kepala Lembang Batualu Selatan</p>' +
    '<div style="height:76px;"></div>' +
    '<p style="margin:0;font-weight:bold;text-decoration:underline;text-transform:uppercase;">Pradyan Rizky Londong Allo</p>' +
    '<p style="margin:2px 0 0 0;font-size:10.5pt;">NIP. 19780512 200502 2 004</p>' +
    '</td></tr></table>' +
    '</body></html>';

  var pdfBlob = HtmlService.createHtmlOutput(html)
    .getAs('application/pdf')
    .setName(data.datePrefix + '_Surat_' + sanitizeFileName_(data.jenisSurat) + '_' + sanitizeFileName_(data.nama) + '.pdf');

  return suratFolder.createFile(pdfBlob);
}

function getLogoDataUri_() {
  try {
    var logoUrl = 'https://dog3n-tappy.github.io/website-batualu-selatan/assets/images/logo-tana-toraja.png';
    var resp = UrlFetchApp.fetch(logoUrl, { muteHttpExceptions: true });
    if (resp.getResponseCode() === 200) {
      var b64 = Utilities.base64Encode(resp.getContent());
      return 'data:image/png;base64,' + b64;
    }
  } catch (ignore) {}
  return '';
}

function formatTanggalIndo_(dateObj) {
  var bulan = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  return dateObj.getDate() + ' ' + bulan[dateObj.getMonth()] + ' ' + dateObj.getFullYear();
}

function escapeHtmlGas_(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
