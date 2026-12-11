import { tru_isValidAppsScriptUrl, tru_testSheetConnection } from '../../core/tru-sheets-client';
import { tru_escapeHtml, tru_loadSettings, tru_saveSettings } from '../../core/tru-store';

export function tru_renderSettingsView(
  container: HTMLElement,
  onNotify: (msg: string, type?: 'success' | 'error') => void
): void {
  const settings = tru_loadSettings();

  container.innerHTML = `
    <div class="tru-grid tru-grid--2">
      <section class="tru-card">
        <h2 class="tru-card__title">Pengaturan Sekolah & Koneksi Google Sheets</h2>
        <form id="tru-settings-form" class="tru-form">
          <label class="tru-label">Nama Sekolah TK / PAUD
            <input type="text" id="tru-set-school" class="tru-input" value="${tru_escapeHtml(settings.schoolName)}" required />
          </label>
          <label class="tru-label">Tahun Ajaran
            <input type="text" id="tru-set-year" class="tru-input" value="${tru_escapeHtml(settings.academicYear)}" required />
          </label>
          <label class="tru-label">URL Web App Google Apps Script (Gratis)
            <input type="url" id="tru-set-url" class="tru-input" placeholder="https://script.google.com/macros/s/.../exec" value="${tru_escapeHtml(settings.appsScriptUrl)}" />
          </label>
          <div class="tru-toolbar">
            <button type="submit" class="tru-btn tru-btn--primary">Simpan Pengaturan</button>
            <button type="button" id="tru-set-test" class="tru-btn tru-btn--secondary">Uji Koneksi Sheet</button>
          </div>
        </form>
      </section>

      <section class="tru-card">
        <h2 class="tru-card__title">Panduan Hubungkan Google Sheets Gratis</h2>
        <ol class="tru-steps">
          <li>Buka <strong>Google Sheets</strong> baru di Google Drive Anda.</li>
          <li>Klik menu <strong>Extensions &gt; Apps Script</strong>.</li>
          <li>Salin seluruh isi berkas <code>google-apps-script/Code.gs</code> dari proyek ini ke editor Apps Script.</li>
          <li>Klik <strong>Deploy &gt; New deployment &gt; Web app</strong> (Execute as: <em>Me</em>, Who has access: <em>Anyone</em>).</li>
          <li>Salin URL Web App (<code>https://script.google.com/.../exec</code>) lalu tempel di kolom sebelah kiri.</li>
        </ol>
      </section>
    </div>
  `;

  const form = container.querySelector<HTMLFormElement>('#tru-settings-form');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const schoolName = (container.querySelector<HTMLInputElement>('#tru-set-school')?.value ?? '').trim();
    const academicYear = (container.querySelector<HTMLInputElement>('#tru-set-year')?.value ?? '').trim();
    const appsScriptUrl = (container.querySelector<HTMLInputElement>('#tru-set-url')?.value ?? '').trim();

    if (appsScriptUrl && !tru_isValidAppsScriptUrl(appsScriptUrl)) {
      onNotify('URL harus diawali https://script.google.com/', 'error');
      return;
    }

    tru_saveSettings({ schoolName, academicYear, appsScriptUrl });
    onNotify('Pengaturan sekolah & koneksi Sheet berhasil disimpan.', 'success');
  });

  container.querySelector<HTMLButtonElement>('#tru-set-test')?.addEventListener('click', async () => {
    const url = (container.querySelector<HTMLInputElement>('#tru-set-url')?.value ?? '').trim();
    const res = await tru_testSheetConnection(url);
    onNotify(res.message, res.ok ? 'success' : 'error');
  });
}
