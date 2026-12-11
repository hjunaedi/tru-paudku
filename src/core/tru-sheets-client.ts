import type { TruAttendanceRecord, TruStudent, TruSyncResponse } from './tru-types';

export function tru_isValidAppsScriptUrl(url: string): boolean {
  const trimmed = url.trim();
  return trimmed.startsWith('https://script.google.com/');
}

async function tru_postToSheet(
  appsScriptUrl: string,
  payload: Record<string, unknown>
): Promise<TruSyncResponse> {
  if (!tru_isValidAppsScriptUrl(appsScriptUrl)) {
    return { ok: false, message: 'URL Google Apps Script belum diatur atau tidak valid.' };
  }

  try {
    const response = await fetch(appsScriptUrl.trim(), {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      return { ok: false, message: `Server Sheet merespons status ${response.status}.` };
    }

    const data = (await response.json()) as { ok?: boolean; message?: string };
    return {
      ok: Boolean(data.ok ?? true),
      message: data.message ?? 'Data berhasil disinkronkan ke Google Sheets.',
    };
  } catch {
    return {
      ok: false,
      message: 'Gagal terhubung ke Google Sheets. Data tetap tersimpan aman di perangkat.',
    };
  }
}

export async function tru_syncStudentToSheet(
  appsScriptUrl: string,
  student: TruStudent
): Promise<TruSyncResponse> {
  return tru_postToSheet(appsScriptUrl, {
    action: 'upsert_student',
    student,
  });
}

export async function tru_syncAttendanceToSheet(
  appsScriptUrl: string,
  records: TruAttendanceRecord[]
): Promise<TruSyncResponse> {
  return tru_postToSheet(appsScriptUrl, {
    action: 'save_attendance_batch',
    records,
  });
}

export async function tru_testSheetConnection(appsScriptUrl: string): Promise<TruSyncResponse> {
  return tru_postToSheet(appsScriptUrl, { action: 'ping' });
}
