import { TRU_STORAGE_KEYS } from './tru-constants';
import type { TruAppSettings, TruAttendanceRecord, TruStudent } from './tru-types';

const TRU_SEED_STUDENTS: TruStudent[] = [
  {
    id: 'stu_001',
    nis: '202601',
    name: 'Aisyah Putri Ramadhani',
    className: 'TK A',
    gender: 'P',
    parentName: 'Ibu Siti Aminah',
    parentPhone: '081234567801',
    createdAt: '2026-12-01T07:00:00.000Z',
  },
  {
    id: 'stu_002',
    nis: '202602',
    name: 'Muhammad Fatih Alfarizi',
    className: 'TK A',
    gender: 'L',
    parentName: 'Bapak Budi Santoso',
    parentPhone: '081234567802',
    createdAt: '2026-12-01T07:05:00.000Z',
  },
  {
    id: 'stu_003',
    nis: '202603',
    name: 'Nadia Azzahra',
    className: 'TK B',
    gender: 'P',
    parentName: 'Ibu Rina Kusuma',
    parentPhone: '081234567803',
    createdAt: '2026-12-01T07:10:00.000Z',
  },
];

export function tru_escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function tru_loadStudents(): TruStudent[] {
  try {
    const raw = localStorage.getItem(TRU_STORAGE_KEYS.STUDENTS);
    if (!raw) {
      localStorage.setItem(TRU_STORAGE_KEYS.STUDENTS, JSON.stringify(TRU_SEED_STUDENTS));
      return [...TRU_SEED_STUDENTS];
    }
    return JSON.parse(raw) as TruStudent[];
  } catch {
    return [...TRU_SEED_STUDENTS];
  }
}

export function tru_saveStudents(students: TruStudent[]): void {
  localStorage.setItem(TRU_STORAGE_KEYS.STUDENTS, JSON.stringify(students));
}

export function tru_loadAttendance(): TruAttendanceRecord[] {
  try {
    const raw = localStorage.getItem(TRU_STORAGE_KEYS.ATTENDANCE);
    return raw ? (JSON.parse(raw) as TruAttendanceRecord[]) : [];
  } catch {
    return [];
  }
}

export function tru_saveAttendance(records: TruAttendanceRecord[]): void {
  localStorage.setItem(TRU_STORAGE_KEYS.ATTENDANCE, JSON.stringify(records));
}

export function tru_loadSettings(): TruAppSettings {
  const defaults: TruAppSettings = {
    schoolName: 'PAUD / TK Ceria Nusantara',
    academicYear: '2026/2027',
    appsScriptUrl: '',
  };
  try {
    const raw = localStorage.getItem(TRU_STORAGE_KEYS.SETTINGS);
    if (!raw) return defaults;
    return { ...defaults, ...(JSON.parse(raw) as Partial<TruAppSettings>) };
  } catch {
    return defaults;
  }
}

export function tru_saveSettings(settings: TruAppSettings): void {
  localStorage.setItem(TRU_STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
}
