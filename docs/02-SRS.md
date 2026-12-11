# 02-SRS — System Requirement Specification (Tru PaudKu v1.0.0)

## 1. Aturan Validasi Bisnis
- **Siswa:** Nama lengkap wajib diisi (minimal 2 karakter), NIS/NISN opsional namun unik jika diisi, Kelas wajib dipilih, Nama Wali & No HP Wali opsional.
- **Absensi:** Tanggal wajib format `YYYY-MM-DD`, status hanya boleh salah satu dari `Hadir`, `Sakit`, `Izin`, `Alfa`.
- **URL Apps Script:** Harus diawali `https://script.google.com/` jika mode sinkronisasi aktif.

## 2. Failure States & Penanganan Error
- **Mode Lokal (Offline/Demo Fallback):** Jika URL Apps Script belum diisi atau jaringan terputus, data tetap tersimpan aman di `localStorage` dengan penanda status sinkronisasi.
- **Error Jaringan / CORS:** Tangkap error fetch dengan pesan ramah pengguna dalam bahasa Indonesia tanpa membuat aplikasi crash.
