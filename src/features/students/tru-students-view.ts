import { TRU_DEFAULT_CLASSES } from '../../core/tru-constants';
import { tru_emit } from '../../core/tru-event-bus';
import { tru_syncStudentToSheet } from '../../core/tru-sheets-client';
import { tru_escapeHtml, tru_loadSettings, tru_loadStudents, tru_saveStudents } from '../../core/tru-store';
import type { TruStudent } from '../../core/tru-types';

export function tru_renderStudentsView(
  container: HTMLElement,
  onNotify: (msg: string, type?: 'success' | 'error') => void
): void {
  let students = tru_loadStudents();
  let filterClass = 'Semua';
  let searchQuery = '';

  const render = (): void => {
    const filtered = students.filter((s) => {
      const matchClass = filterClass === 'Semua' || s.className === filterClass;
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.nis.toLowerCase().includes(q) ||
        s.parentName.toLowerCase().includes(q);
      return matchClass && matchSearch;
    });

    const classOptions = TRU_DEFAULT_CLASSES.map(
      (c) => `<option value="${tru_escapeHtml(c)}">${tru_escapeHtml(c)}</option>`
    ).join('');

    const filterOptions = ['Semua', ...TRU_DEFAULT_CLASSES]
      .map(
        (c) =>
          `<option value="${tru_escapeHtml(c)}" ${c === filterClass ? 'selected' : ''}>${tru_escapeHtml(c)}</option>`
      )
      .join('');

    const rows =
      filtered.length === 0
        ? `<tr><td colspan="6" class="tru-empty">Belum ada data siswa yang cocok.</td></tr>`
        : filtered
            .map(
              (s) => `
          <tr>
            <td><strong>${tru_escapeHtml(s.nis || '-')}</strong></td>
            <td>${tru_escapeHtml(s.name)}</td>
            <td><span class="tru-badge tru-badge--info">${tru_escapeHtml(s.className)}</span></td>
            <td>${s.gender === 'L' ? 'Laki-laki' : 'Perempuan'}</td>
            <td>${tru_escapeHtml(s.parentName || '-')} <small class="tru-muted">(${tru_escapeHtml(s.parentPhone || '-')})</small></td>
            <td>
              <button type="button" class="tru-btn tru-btn--danger tru-btn--sm" data-delete-id="${tru_escapeHtml(s.id)}">Hapus</button>
            </td>
          </tr>`
            )
            .join('');

    container.innerHTML = `
      <div class="tru-grid tru-grid--2">
        <section class="tru-card">
          <h2 class="tru-card__title">Tambah Data Siswa Baru</h2>
          <form id="tru-student-form" class="tru-form">
            <label class="tru-label">Nama Lengkap Siswa *
              <input type="text" id="tru-stu-name" class="tru-input" placeholder="Contoh: Zahra Aulia" required minlength="2" />
            </label>
            <div class="tru-grid tru-grid--2">
              <label class="tru-label">NIS / No Induk
                <input type="text" id="tru-stu-nis" class="tru-input" placeholder="202604" />
              </label>
              <label class="tru-label">Kelas / Rombel *
                <select id="tru-stu-class" class="tru-input">${classOptions}</select>
              </label>
            </div>
            <div class="tru-grid tru-grid--2">
              <label class="tru-label">Jenis Kelamin
                <select id="tru-stu-gender" class="tru-input">
                  <option value="P">Perempuan</option>
                  <option value="L">Laki-laki</option>
                </select>
              </label>
              <label class="tru-label">No HP Wali
                <input type="text" id="tru-stu-phone" class="tru-input" placeholder="0812..." />
              </label>
            </div>
            <label class="tru-label">Nama Orang Tua / Wali
              <input type="text" id="tru-stu-parent" class="tru-input" placeholder="Contoh: Ibu Dewi" />
            </label>
            <button type="submit" class="tru-btn tru-btn--primary">Simpan Siswa & Sinkron ke Sheet</button>
          </form>
        </section>

        <section class="tru-card">
          <div class="tru-card__header">
            <h2 class="tru-card__title">Daftar Siswa (${filtered.length})</h2>
            <div class="tru-toolbar">
              <input type="search" id="tru-stu-search" class="tru-input tru-input--sm" placeholder="Cari nama / NIS..." value="${tru_escapeHtml(searchQuery)}" />
              <select id="tru-stu-filter" class="tru-input tru-input--sm">${filterOptions}</select>
            </div>
          </div>
          <div class="tru-table-wrap">
            <table class="tru-table">
              <thead>
                <tr>
                  <th>NIS</th>
                  <th>Nama Siswa</th>
                  <th>Kelas</th>
                  <th>JK</th>
                  <th>Wali & Kontak</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </section>
      </div>
    `;

    const form = container.querySelector<HTMLFormElement>('#tru-student-form');
    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const nameInput = container.querySelector<HTMLInputElement>('#tru-stu-name');
      const nisInput = container.querySelector<HTMLInputElement>('#tru-stu-nis');
      const classSelect = container.querySelector<HTMLSelectElement>('#tru-stu-class');
      const genderSelect = container.querySelector<HTMLSelectElement>('#tru-stu-gender');
      const parentInput = container.querySelector<HTMLInputElement>('#tru-stu-parent');
      const phoneInput = container.querySelector<HTMLInputElement>('#tru-stu-phone');

      const name = (nameInput?.value ?? '').trim();
      if (name.length < 2) {
        onNotify('Nama siswa minimal 2 karakter.', 'error');
        return;
      }

      const newStudent: TruStudent = {
        id: `stu_${Date.now()}`,
        nis: (nisInput?.value ?? '').trim(),
        name,
        className: classSelect?.value ?? TRU_DEFAULT_CLASSES[0],
        gender: (genderSelect?.value as 'L' | 'P') ?? 'P',
        parentName: (parentInput?.value ?? '').trim(),
        parentPhone: (phoneInput?.value ?? '').trim(),
        createdAt: new Date().toISOString(),
      };

      students = [newStudent, ...students];
      tru_saveStudents(students);
      tru_emit('tru:student:saved', newStudent);

      const settings = tru_loadSettings();
      if (settings.appsScriptUrl.trim()) {
        const res = await tru_syncStudentToSheet(settings.appsScriptUrl, newStudent);
        onNotify(res.message, res.ok ? 'success' : 'error');
      } else {
        onNotify(`Siswa "${newStudent.name}" tersimpan lokal (Sheet belum dihubungkan).`, 'success');
      }
      render();
    });

    container.querySelector<HTMLInputElement>('#tru-stu-search')?.addEventListener('input', (e) => {
      searchQuery = (e.target as HTMLInputElement).value;
      render();
    });

    container.querySelector<HTMLSelectElement>('#tru-stu-filter')?.addEventListener('change', (e) => {
      filterClass = (e.target as HTMLSelectElement).value;
      render();
    });

    container.querySelectorAll<HTMLButtonElement>('[data-delete-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.deleteId;
        if (!id) return;
        students = students.filter((s) => s.id !== id);
        tru_saveStudents(students);
        onNotify('Data siswa dihapus dari daftar lokal.', 'success');
        render();
      });
    });
  };

  render();
}
