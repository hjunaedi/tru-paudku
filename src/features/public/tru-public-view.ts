import { TRU_APP_NAME, TRU_APP_VERSION } from '../../core/tru-constants';
import { tru_escapeHtml, tru_loadAttendance, tru_loadSettings, tru_loadStudents } from '../../core/tru-store';

export function tru_renderPublicView(
  container: HTMLElement,
  onGoLogin: () => void
): void {
  const settings = tru_loadSettings();
  const students = tru_loadStudents();
  const attendance = tru_loadAttendance();
  const today = new Date().toISOString().slice(0, 10);
  const todayRecords = attendance.filter((a) => a.date === today);
  const presentToday = todayRecords.filter((a) => a.status === 'Hadir').length;

  container.innerHTML = `
    <header class="tru-header">
      <div>
        <span class="tru-badge tru-badge--ok">Portal Publik Wali Siswa</span>
        <h1 class="tru-brand">${tru_escapeHtml(settings.schoolName)}</h1>
        <p class="tru-subtitle">${TRU_APP_NAME} v${TRU_APP_VERSION} — TA ${tru_escapeHtml(settings.academicYear)}</p>
      </div>
      <div class="tru-header__actions">
        <button type="button" id="tru-go-login-btn" class="tru-btn tru-btn--primary">Login Guru / Admin</button>
      </div>
    </header>

    <main>
      <div class="tru-stats-row">
        <div class="tru-stat tru-stat--info"><span>Total Siswa Aktif</span><strong>${students.length}</strong></div>
        <div class="tru-stat tru-stat--ok"><span>Hadir Hari Ini (${today})</span><strong>${presentToday}</strong></div>
      </div>

      <section class="tru-card">
        <h2 class="tru-card__title">Cek Kehadiran Putra/Putri Hari Ini</h2>
        <p class="tru-muted">Masukkan nama lengkap atau nama panggilan siswa untuk melihat status kehadiran hari ini.</p>
        <form id="tru-public-search-form" class="tru-toolbar">
          <input type="text" id="tru-public-query" class="tru-input" required minlength="2" maxlength="60" placeholder="Ketik nama siswa..." />
          <button type="submit" class="tru-btn tru-btn--primary">Cek Status</button>
        </form>
        <div id="tru-public-result" class="tru-public-result"></div>
      </section>

      <section class="tru-card">
        <h2 class="tru-card__title">Informasi Umum Sekolah</h2>
        <ul class="tru-public-list">
          <li><strong>Jam Kegiatan Belajar:</strong> Senin – Jumat, 07.30 – 11.00 WIB</li>
          <li><strong>Tahun Ajaran Aktif:</strong> ${tru_escapeHtml(settings.academicYear)}</li>
          <li><strong>Catatan:</strong> Halaman ini hanya menampilkan ringkasan kehadiran. Untuk pengelolaan data siswa, silakan hubungi wali kelas atau login sebagai Admin.</li>
        </ul>
      </section>
    </main>
  `;

  container.querySelector('#tru-go-login-btn')?.addEventListener('click', onGoLogin);

  const form = container.querySelector<HTMLFormElement>('#tru-public-search-form');
  const resultBox = container.querySelector<HTMLDivElement>('#tru-public-result');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!resultBox) return;
    const query = (container.querySelector<HTMLInputElement>('#tru-public-query')?.value ?? '').trim().toLowerCase();
    const matched = students.filter((s) => s.name.toLowerCase().includes(query));

    if (matched.length === 0) {
      resultBox.innerHTML = `<p class="tru-muted">Data siswa dengan nama tersebut belum ditemukan.</p>`;
      return;
    }

    resultBox.innerHTML = matched
      .slice(0, 5)
      .map((s) => {
        const rec = todayRecords.find((a) => a.studentId === s.id);
        const statusLabel = rec ? rec.status : 'Belum Diabsen';
        const badgeClass =
          statusLabel === 'Hadir'
            ? 'tru-badge--ok'
            : statusLabel === 'Belum Diabsen'
              ? 'tru-badge--info'
              : 'tru-badge--warn';
        return `
          <div class="tru-public-item">
            <div>
              <strong>${tru_escapeHtml(s.name)}</strong>
              <span class="tru-muted">(${tru_escapeHtml(s.className)})</span>
            </div>
            <span class="tru-badge ${badgeClass}">${tru_escapeHtml(statusLabel)}</span>
          </div>
        `;
      })
      .join('');
  });
}
