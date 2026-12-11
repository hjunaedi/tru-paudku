import { TRU_APP_NAME, TRU_APP_VERSION, TRU_DEFAULT_PIN, TRU_STORAGE_KEYS } from '../../core/tru-constants';

export interface TruAuthSession {
  operatorName: string;
  loggedInAt: string;
}

export function tru_getAuthSession(): TruAuthSession | null {
  try {
    const raw = sessionStorage.getItem(TRU_STORAGE_KEYS.AUTH_SESSION);
    if (!raw) return null;
    return JSON.parse(raw) as TruAuthSession;
  } catch {
    return null;
  }
}

export function tru_isAuthenticated(): boolean {
  return tru_getAuthSession() !== null;
}

export function tru_logout(): void {
  sessionStorage.removeItem(TRU_STORAGE_KEYS.AUTH_SESSION);
}

export function tru_renderAuthView(
  container: HTMLElement,
  onSuccess: () => void,
  onToast: (msg: string, type?: 'success' | 'error') => void,
  onGoPublic?: () => void
): void {
  container.innerHTML = `
    <div class="tru-auth-wrap">
      <section class="tru-card tru-auth-card">
        <div class="tru-auth-card__head">
          <span class="tru-badge tru-badge--info">AUTH_GATE_POLICY</span>
          <h1 class="tru-brand">${TRU_APP_NAME} v${TRU_APP_VERSION}</h1>
          <p class="tru-muted">Masuk ke Dashboard Administrasi TK/PAUD</p>
        </div>
        <form id="tru-login-form" class="tru-form">
          <label class="tru-field">
            <span>Nama Operator / Guru</span>
            <input type="text" id="tru-login-name" required minlength="2" maxlength="60" placeholder="Contoh: Ibu Siti (Admin PAUD)" />
          </label>
          <label class="tru-field">
            <span>PIN Akses Dashboard</span>
            <input type="password" id="tru-login-pin" required minlength="6" maxlength="20" placeholder="Default: 123456" autocomplete="current-password" />
          </label>
          <button type="submit" class="tru-btn tru-btn--primary tru-btn--full">Masuk ke Dashboard</button>
        </form>
        <p class="tru-muted tru-auth-card__hint">
          Keamanan aktif: Sesi otomatis berakhir saat tab ditutup. PIN default demo: <strong>${TRU_DEFAULT_PIN}</strong>.
        </p>
        ${onGoPublic ? `<button type="button" id="tru-auth-public-btn" class="tru-btn tru-btn--secondary tru-btn--full" style="margin-top:0.75rem;">Buka Halaman Publik (Wali Siswa)</button>` : ''}
      </section>
    </div>
  `;

  container.querySelector('#tru-auth-public-btn')?.addEventListener('click', () => {
    onGoPublic?.();
  });

  const form = container.querySelector<HTMLFormElement>('#tru-login-form');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameInput = container.querySelector<HTMLInputElement>('#tru-login-name');
    const pinInput = container.querySelector<HTMLInputElement>('#tru-login-pin');
    const operatorName = (nameInput?.value ?? '').trim();
    const pin = (pinInput?.value ?? '').trim();

    if (operatorName.length < 2) {
      onToast('Nama operator minimal 2 karakter.', 'error');
      return;
    }
    if (pin !== TRU_DEFAULT_PIN) {
      onToast('PIN akses salah. Gunakan PIN default 123456.', 'error');
      return;
    }

    const session: TruAuthSession = {
      operatorName,
      loggedInAt: new Date().toISOString(),
    };
    sessionStorage.setItem(TRU_STORAGE_KEYS.AUTH_SESSION, JSON.stringify(session));
    onToast(`Selamat datang, ${operatorName}!`, 'success');
    onSuccess();
  });
}
