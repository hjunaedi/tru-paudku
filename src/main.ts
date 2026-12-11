import './styles/tru-main.css';
import { TRU_APP_NAME, TRU_APP_VERSION } from './core/tru-constants';
import { tru_isValidAppsScriptUrl } from './core/tru-sheets-client';
import { tru_escapeHtml, tru_loadAttendance, tru_loadSettings, tru_loadStudents } from './core/tru-store';
import type { TruTabKey } from './core/tru-types';
import { tru_renderAttendanceView } from './features/attendance/tru-attendance-view';
import { tru_getAuthSession, tru_isAuthenticated, tru_logout, tru_renderAuthView } from './features/auth/tru-auth-view';
import { tru_renderPublicView } from './features/public/tru-public-view';
import { tru_renderSettingsView } from './features/settings/tru-settings-view';
import { tru_renderStudentsView } from './features/students/tru-students-view';

const appRoot = document.querySelector<HTMLDivElement>('#app');
let activeTab: TruTabKey = 'dashboard';

function tru_showToast(message: string, type: 'success' | 'error' = 'success'): void {
  document.querySelector('.tru-toast')?.remove();
  const toast = document.createElement('div');
  toast.className = `tru-toast tru-toast--${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

function tru_renderDashboard(container: HTMLElement): void {
  const students = tru_loadStudents();
  const attendance = tru_loadAttendance();
  const today = new Date().toISOString().slice(0, 10);
  const todayRecords = attendance.filter((a) => a.date === today);
  const presentToday = todayRecords.filter((a) => a.status === 'Hadir').length;

  container.innerHTML = `
    <div class="tru-stats-row">
      <div class="tru-stat tru-stat--info"><span>Total Siswa</span><strong>${students.length}</strong></div>
      <div class="tru-stat tru-stat--ok"><span>Hadir Hari Ini</span><strong>${presentToday}</strong></div>
      <div class="tru-stat tru-stat--warn"><span>Total Catatan Absen</span><strong>${attendance.length}</strong></div>
    </div>
    <section class="tru-card">
      <h2 class="tru-card__title">Selamat Datang di ${TRU_APP_NAME} v${TRU_APP_VERSION}</h2>
      <p class="tru-muted">Aplikasi administrasi TK/PAUD gratis berbasis Cloudflare Pages, GitHub, dan Google Sheets otomatis.</p>
      <div class="tru-toolbar">
        <button type="button" class="tru-btn tru-btn--primary" data-go-tab="attendance">Mulai Absensi Hari Ini</button>
        <button type="button" class="tru-btn tru-btn--secondary" data-go-tab="students">Kelola Data Siswa</button>
      </div>
    </section>
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-go-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = (btn.dataset.goTab as TruTabKey) ?? 'dashboard';
      tru_renderApp();
    });
  });
}

function tru_isPublicMode(): boolean {
  const params = new URLSearchParams(window.location.search);
  return params.get('mode') === 'public' || window.location.hash === '#publik';
}

function tru_renderApp(): void {
  if (!appRoot) return;
  if (tru_isPublicMode()) {
    tru_renderPublicView(appRoot, () => {
      window.history.replaceState({}, '', window.location.pathname);
      tru_renderApp();
    });
    return;
  }
  if (!tru_isAuthenticated()) {
    tru_renderAuthView(
      appRoot,
      () => tru_renderApp(),
      tru_showToast,
      () => {
        window.history.replaceState({}, '', `${window.location.pathname}?mode=public`);
        tru_renderApp();
      }
    );
    return;
  }

  const session = tru_getAuthSession();
  const settings = tru_loadSettings();
  const connected = tru_isValidAppsScriptUrl(settings.appsScriptUrl);

  const tabs: Array<{ key: TruTabKey; label: string }> = [
    { key: 'dashboard', label: 'Dashboard' },
    { key: 'students', label: 'Data Siswa' },
    { key: 'attendance', label: 'Absensi Harian' },
    { key: 'settings', label: 'Pengaturan Sheet' },
  ];

  const navHtml = tabs
    .map(
      (t) =>
        `<button type="button" class="tru-nav__btn ${t.key === activeTab ? 'tru-nav__btn--active' : ''}" data-tab="${t.key}">${t.label}</button>`
    )
    .join('');

  appRoot.innerHTML = `
    <header class="tru-header">
      <div>
        <h1 class="tru-brand">${TRU_APP_NAME} v${TRU_APP_VERSION}</h1>
        <p class="tru-subtitle">${tru_escapeHtml(settings.schoolName)} — TA ${tru_escapeHtml(settings.academicYear)}</p>
      </div>
      <div class="tru-header__actions">
        <span class="tru-badge ${connected ? 'tru-badge--ok' : 'tru-badge--info'}">
          ${connected ? 'Terhubung Google Sheets' : 'Mode Lokal (Offline)'}
        </span>
        <button type="button" id="tru-logout-btn" class="tru-btn tru-btn--secondary" title="Keluar (${tru_escapeHtml(session?.operatorName ?? 'Operator')})">Keluar</button>
      </div>
    </header>
    <nav class="tru-nav">${navHtml}</nav>
    <main id="tru-main-view"></main>
  `;

  appRoot.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = (btn.dataset.tab as TruTabKey) ?? 'dashboard';
      tru_renderApp();
    });
  });

  appRoot.querySelector('#tru-logout-btn')?.addEventListener('click', () => {
    tru_logout();
    tru_showToast('Sesi berakhir. Silakan login kembali.', 'success');
    tru_renderApp();
  });

  const mainView = appRoot.querySelector<HTMLElement>('#tru-main-view');
  if (!mainView) return;

  if (activeTab === 'dashboard') tru_renderDashboard(mainView);
  else if (activeTab === 'students') tru_renderStudentsView(mainView, tru_showToast);
  else if (activeTab === 'attendance') tru_renderAttendanceView(mainView, tru_showToast);
  else tru_renderSettingsView(mainView, tru_showToast);
}

tru_renderApp();
