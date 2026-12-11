# 05-TASK-BREAKDOWN — Tru PaudKu v1.0.0

1. **[S] Inisialisasi Proyek:** Buat `package.json`, `tsconfig.json`, `index.html`, dan `tru-identity.json`.
2. **[S] Core & Slot Besi Sambungan:** Buat `tru-constants.ts`, `tru-types.ts`, `tru-event-bus.ts`, dan `tru-sheets-client.ts`.
3. **[M] Modul Data Siswa & Kelas:** Buat `features/students/` (CRUD siswa, filter kelas, penyimpanan lokal + sinkronisasi Sheet).
4. **[M] Modul Absensi Harian Otomatis:** Buat `features/attendance/` (pilih tanggal & kelas, 1-klik status Hadir/Sakit/Izin/Alfa, rekap, kirim otomatis ke Google Sheets).
5. **[S] Modul Pengaturan & Skrip Google Apps Script:** Buat `features/settings/` dan `google-apps-script/Code.gs` siap salin.
6. **[S] Styling & Validasi:** Lengkapi `tru-main.css`, jalankan `tsc --noEmit` dan `npm run build`.
