# 03-SDD — System Design Document & Slot Besi Sambungan (Tru PaudKu v1.0.0)

## 1. Modular Feature Folders (`src/`)
```text
src/
├── core/
│   ├── tru-constants.ts      # Konstanta TRU_APP_VERSION, TRU_STORAGE_KEYS
│   ├── tru-types.ts          # Tipe data eksplisit Siswa, Kelas, Absensi, Config
│   ├── tru-event-bus.ts      # Slot Besi Sambungan (Event Bus tru_on / tru_emit)
│   └── tru-sheets-client.ts  # Klien sinkronisasi Google Apps Script Web App
├── features/
│   ├── students/             # Modul Data Siswa
│   ├── attendance/           # Modul Absensi Harian & Rekap
│   └── settings/             # Modul Pengaturan Koneksi Google Sheets & Apps Script
├── styles/
│   └── tru-main.css          # Design tokens & komponen .tru-*
└── main.ts                   # Entry point aplikasi
```

## 2. Slot Besi Sambungan
- **Event Bus (`tru-event-bus.ts`):** Menyediakan `tru_on(event, handler)` dan `tru_emit(event, payload)` untuk event `tru:student:saved`, `tru:attendance:saved`, `tru:sync:completed` agar fitur masa depan (mis. notifikasi WA atau SPP) dapat disambungkan tanpa mengubah kode inti.
- **Google Apps Script (`google-apps-script/Code.gs`):** Menyediakan tab terpisah `Siswa` dan `Absensi` yang kompatibel mundur.
