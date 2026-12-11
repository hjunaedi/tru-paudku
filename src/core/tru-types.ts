export type TruAttendanceStatus = 'Hadir' | 'Sakit' | 'Izin' | 'Alfa';

export interface TruStudent {
  id: string;
  nis: string;
  name: string;
  className: string;
  gender: 'L' | 'P';
  parentName: string;
  parentPhone: string;
  createdAt: string;
}

export interface TruAttendanceRecord {
  id: string;
  date: string;
  studentId: string;
  studentName: string;
  className: string;
  status: TruAttendanceStatus;
  note: string;
  synced: boolean;
  updatedAt: string;
}

export interface TruAppSettings {
  schoolName: string;
  academicYear: string;
  appsScriptUrl: string;
}

export interface TruSyncResponse {
  ok: boolean;
  message: string;
}

export type TruTabKey = 'dashboard' | 'students' | 'attendance' | 'settings';
