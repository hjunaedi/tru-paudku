import { TRU_DEFAULT_CLASSES } from '../../core/tru-constants';
import { tru_emit } from '../../core/tru-event-bus';
import { tru_syncAttendanceToSheet } from '../../core/tru-sheets-client';
import {
  tru_escapeHtml,
  tru_loadAttendance,
  tru_loadSettings,
  tru_loadStudents,
  tru_saveAttendance,
} from '../../core/tru-store';
import type { TruAttendanceRecord, TruAttendanceStatus } from '../../core/tru-types';

const TRU_STATUS_LIST: readonly TruAttendanceStatus[] = ['Hadir', 'Sakit', 'Izin', 'Alfa'];

export function tru_renderAttendanceView(
  container: HTMLElement,
  onNotify: (msg: string, type?: 'success' | 'error') => void
): void {
  const students = tru_loadStudents();
  let attendance = tru_loadAttendance();
  let selectedDate = new Date().toISOString().slice(0, 10);
  let selectedClass = 'Semua';

  const getStatusForStudent = (studentId: string): TruAttendanceStatus => {
    const found = attendance.find((a) => a.date === selectedDate && a.studentId === studentId);
    return found?.status ?? 'Hadir';
  };

  const render = (): void => {
    const filteredStudents = students.filter(
      (s) => selectedClass === 'Semua' || s.className === selectedClass
    );

    const classOptions = ['Semua', ...TRU_DEFAULT_CLASSES]
      .map(
        (c) =>
          `<option value="${tru_escapeHtml(c)}" ${c === selectedClass ? 'selected' : ''}>${tru_escapeHtml(c)}</option>`
      )
      .join('');

    const rows =
      filteredStudents.length === 0
        ? `<tr><td colspan="4" class="tru-empty">Tidak ada siswa di kelas ini.</td></tr>`
        : filteredStudents
            .map((s) => {
              const current = getStatusForStudent(s.id);
              const buttons = TRU_STATUS_LIST.map((st) => {
                const active = st === current ? 'tru-pill--active' : '';
                return `<button type="button" class="tru-pill tru-pill--${st.toLowerCase()} ${active}" data-stu-id="${tru_escapeHtml(s.id)}" data-status="${st}">${st}</button>`;
              }).join('');
              return `
                <tr>
                  <td><strong>${tru_escapeHtml(s.name)}</strong></td>
                  <td><span class="tru-badge tru-badge--info">${tru_escapeHtml(s.className)}</span></td>
                  <td><div class="tru-pill-group">${buttons}</div></td>
                  <td><span class="tru-muted">${current}</span></td>
                </tr>`;
            })
            .join('');

    const dayRecords = attendance.filter((a) => a.date === selectedDate);
    const summary = {
      Hadir: dayRecords.filter((r) => r.status === 'Hadir').length,
      Sakit: dayRecords.filter((r) => r.status === 'Sakit').length,
      Izin: dayRecords.filter((r) => r.status === 'Izin').length,
      Alfa: dayRecords.filter((r) => r.status === 'Alfa').length,
    };

    container.innerHTML = `
      <section class="tru-card">
        <div class="tru-card__header">
          <div>
            <h2 class="tru-card__title">Absensi Harian Otomatis ke Google Sheets</h2>
            <p class="tru-muted">Klik status kehadiran tiap siswa lalu tekan Simpan & Kirim ke Sheet.</p>
          </div>
          <div class="tru-toolbar">
            <input type="date" id="tru-att-date" class="tru-input tru-input--sm" value="${tru_escapeHtml(selectedDate)}" />
            <select id="tru-att-class" class="tru-input tru-input--sm">${classOptions}</select>
            <button type="button" id="tru-att-save" class="tru-btn tru-btn--primary">Simpan & Kirim ke Sheet</button>
          </div>
        </div>

        <div class="tru-stats-row">
          <div class="tru-stat tru-stat--ok"><span>Hadir</span><strong>${summary.Hadir}</strong></div>
          <div class="tru-stat tru-stat--warn"><span>Sakit</span><strong>${summary.Sakit}</strong></div>
          <div class="tru-stat tru-stat--info"><span>Izin</span><strong>${summary.Izin}</strong></div>
          <div class="tru-stat tru-stat--danger"><span>Alfa</span><strong>${summary.Alfa}</strong></div>
        </div>

        <div class="tru-table-wrap">
          <table class="tru-table">
            <thead>
              <tr>
                <th>Nama Siswa</th>
                <th>Kelas</th>
                <th>Pilih Kehadiran</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </section>
    `;

    container.querySelector<HTMLInputElement>('#tru-att-date')?.addEventListener('change', (e) => {
      selectedDate = (e.target as HTMLInputElement).value;
      render();
    });

    container.querySelector<HTMLSelectElement>('#tru-att-class')?.addEventListener('change', (e) => {
      selectedClass = (e.target as HTMLSelectElement).value;
      render();
    });

    container.querySelectorAll<HTMLButtonElement>('[data-stu-id][data-status]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const studentId = btn.dataset.stuId;
        const status = btn.dataset.status as TruAttendanceStatus | undefined;
        if (!studentId || !status) return;
        const stu = students.find((s) => s.id === studentId);
        if (!stu) return;

        const recordId = `att_${selectedDate}_${studentId}`;
        const existingIdx = attendance.findIndex((a) => a.id === recordId);
        const record: TruAttendanceRecord = {
          id: recordId,
          date: selectedDate,
          studentId,
          studentName: stu.name,
          className: stu.className,
          status,
          note: '',
          synced: false,
          updatedAt: new Date().toISOString(),
        };

        if (existingIdx >= 0) {
          attendance[existingIdx] = record;
        } else {
          attendance = [record, ...attendance];
        }
        tru_saveAttendance(attendance);
        render();
      });
    });

    container.querySelector<HTMLButtonElement>('#tru-att-save')?.addEventListener('click', async () => {
      const batch: TruAttendanceRecord[] = filteredStudents.map((stu) => {
        const recordId = `att_${selectedDate}_${stu.id}`;
        const existing = attendance.find((a) => a.id === recordId);
        return (
          existing ?? {
            id: recordId,
            date: selectedDate,
            studentId: stu.id,
            studentName: stu.name,
            className: stu.className,
            status: 'Hadir',
            note: '',
            synced: false,
            updatedAt: new Date().toISOString(),
          }
        );
      });

      const otherRecords = attendance.filter(
        (a) => !batch.some((b) => b.id === a.id)
      );
      attendance = [...batch, ...otherRecords];
      tru_saveAttendance(attendance);
      tru_emit('tru:attendance:saved', batch);

      const settings = tru_loadSettings();
      if (!settings.appsScriptUrl.trim()) {
        onNotify(`Absensi ${batch.length} siswa tersimpan lokal. Atur URL Sheet di Pengaturan untuk sinkron otomatis.`, 'success');
        return;
      }

      const res = await tru_syncAttendanceToSheet(settings.appsScriptUrl, batch);
      if (res.ok) {
        attendance = attendance.map((a) =>
          batch.some((b) => b.id === a.id) ? { ...a, synced: true } : a
        );
        tru_saveAttendance(attendance);
      }
      onNotify(res.message, res.ok ? 'success' : 'error');
    });
  };

  render();
}
