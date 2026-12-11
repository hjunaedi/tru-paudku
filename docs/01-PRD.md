# 01-PRD — Tru PaudKu v1.0.0
**Aplikasi Administrasi Sekolah TK / PAUD & Absensi Google Sheets Otomatis**

## 1. Problem Statement
Pengelola sekolah TK dan PAUD sering masih mencatat data siswa, data kelas, serta absensi harian secara manual di buku tulis atau file terpisah. Hal ini menyulitkan rekap kehadiran bulanan, rawan tercecer, dan memakan waktu guru saat menyusun laporan untuk orang tua maupun yayasan.

## 2. Goals
| Metrik | Kondisi Saat Ini | Target v1.0.0 |
| :--- | :--- | :--- |
| Pencatatan Data Siswa | Buku manual / file terpisah | Terpusat & tersinkron ke Google Sheets |
| Input Absensi Harian | Rekap manual di akhir bulan | 1 klik per siswa, otomatis masuk tab Absensi Sheet |
| Biaya Infrastruktur | Berbayar jika pakai server VPS | 100% Gratis (GitHub + Cloudflare Pages + Google Sheets) |

## 3. Target Users
- **Admin / Tata Usaha PAUD:** Mengelola data siswa, kelas, dan pengaturan koneksi Google Sheets.
- **Guru Kelas:** Mencatat absensi harian siswa (Hadir, Sakit, Izin, Alfa) dan melihat rekap kehadiran.

## 4. User Stories
- Sebagai **Admin**, saya ingin menyimpan dan memperbarui data siswa beserta kelasnya agar arsip sekolah rapi dan mudah dicari.
- Sebagai **Guru**, saya ingin menandai kehadiran siswa setiap hari dalam satu layar agar data absensi otomatis tersimpan ke Google Sheets.
- Sebagai **Admin**, saya ingin aplikasi tetap bisa dipakai secara lokal (mode demo/offline fallback) sebelum atau saat koneksi Google Sheets dikonfigurasi.

## 5. Functional Requirements
| ID | Modul | Requirement |
| :--- | :--- | :--- |
| FR-01 | Data Siswa | Tambah, ubah, hapus, cari, dan filter siswa berdasarkan kelas. |
| FR-02 | Data Kelas | Kelola daftar kelas/rombel TK/PAUD (mis. Kelompok Bermain, TK A, TK B). |
| FR-03 | Absensi Harian | Pilih tanggal & kelas, tandai status (Hadir/Sakit/Izin/Alfa), simpan otomatis ke Google Sheets. |
| FR-04 | Rekap Kehadiran | Ringkasan total Hadir, Sakit, Izin, Alfa per tanggal atau per siswa. |
| FR-05 | Koneksi Sheet | Pengaturan URL Web App Google Apps Script + uji koneksi + panduan 1-klik salin skrip Apps Script. |

## 6. Non-Functional Requirements
- **Stack:** Vite + TypeScript (strict), CSS BEM `.tru-*`, maksimal 500 baris per file.
- **Keamanan:** Sanitasi input teks, validasi URL HTTPS Apps Script, tanpa menyimpan kredensial rahasia di frontend.
- **Hosting:** Statis di Cloudflare Pages, source code di GitHub (100% Free Tier).

## 7. Scope
- **Dikerjakan di v1.0.0:** Data Siswa, Data Kelas, Absensi Harian Otomatis ke Google Sheets, Rekap Kehadiran, Pengaturan Apps Script.
- **Sengaja TIDAK dikerjakan di v1.0.0:** Pembayaran SPP online, login multi-role berbasis server, cetak rapor PDF.
- **Rencana Masa Depan:** Modul SPP, Notifikasi WhatsApp orang tua, dan ekspor rapor lewat *Slot Besi Sambungan*.
