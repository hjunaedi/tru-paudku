/**
 * Tru PaudKu v1.0.0 — Google Apps Script Backend (Gratis)
 * Tempel kode ini ke Extensions > Apps Script di Google Sheets Anda,
 * lalu Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 */
function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents || '{}');
    const ss = SpreadsheetApp.getActiveSpreadsheet();

    if (body.action === 'ping') {
      return tru_jsonResponse({ ok: true, message: 'Koneksi Tru PaudKu ke Google Sheets berhasil!' });
    }

    if (body.action === 'upsert_student' && body.student) {
      const sheet = tru_getOrCreateSheet(ss, 'Siswa', [
        'ID', 'NIS', 'Nama Lengkap', 'Kelas', 'JK', 'Nama Wali', 'No HP Wali', 'Dibuat'
      ]);
      const s = body.student;
      tru_upsertRowById(sheet, s.id, [
        s.id, s.nis || '-', s.name, s.className, s.gender, s.parentName || '-', s.parentPhone || '-', s.createdAt
      ]);
      return tru_jsonResponse({ ok: true, message: 'Data siswa tersimpan ke Sheet Siswa.' });
    }

    if (body.action === 'save_attendance_batch' && Array.isArray(body.records)) {
      const sheet = tru_getOrCreateSheet(ss, 'Absensi', [
        'ID', 'Tanggal', 'ID Siswa', 'Nama Siswa', 'Kelas', 'Status', 'Catatan', 'Diperbarui'
      ]);
      body.records.forEach(function (r) {
        tru_upsertRowById(sheet, r.id, [
          r.id, r.date, r.studentId, r.studentName, r.className, r.status, r.note || '-', r.updatedAt
        ]);
      });
      return tru_jsonResponse({ ok: true, message: 'Absensi tersimpan otomatis ke Sheet Absensi.' });
    }

    return tru_jsonResponse({ ok: false, message: 'Aksi tidak dikenali.' });
  } catch (err) {
    return tru_jsonResponse({ ok: false, message: String(err) });
  }
}

function tru_getOrCreateSheet(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  }
  return sheet;
}

function tru_upsertRowById(sheet, id, rowValues) {
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(id)) {
      sheet.getRange(i + 1, 1, 1, rowValues.length).setValues([rowValues]);
      return;
    }
  }
  sheet.appendRow(rowValues);
}

function tru_jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
