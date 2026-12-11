import { login, registerUser } from '../store';
import { icon } from '../icons';

export function pageLogin() {
  const page = document.getElementById('app') || document.getElementById('page');
  if (!page) return;
  page.innerHTML = `
  <div class="relative min-h-screen bg-page px-4 py-10">
    <div aria-hidden="true" class="pointer-events-none fixed inset-0 bg-cover bg-center bg-no-repeat opacity-10" style="background-image:url('${import.meta.env.BASE_URL}login-bg.svg')"></div>
    <div class="relative mx-auto flex min-h-[calc(100vh/var(--ui-zoom,1)-5rem)] w-full max-w-[76rem] items-center justify-center">
      <div class="grid w-full overflow-hidden rounded-[2rem] bg-white shadow-xl lg:min-h-[640px] lg:grid-cols-2">
        <div class="relative hidden bg-sky-500 p-10 text-white lg:flex lg:flex-col lg:justify-between lg:p-14">
          <div>
            <div class="flex items-center gap-3">
              <span class="grid h-14 w-14 place-items-center rounded-2xl bg-white/15 ring-1 ring-white/20">
                <svg viewBox="0 0 24 24" fill="none" class="h-8 w-8"><path d="M4 16l4-5 3.2 3L16 8l4 8" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16" cy="8" r="2.2" fill="#fbbf24" stroke="#fff" stroke-width="1.4"/></svg>
              </span>
              <div>
                <p class="font-display text-xl font-extrabold tracking-tight">SIMPRESI</p>
                <p class="text-xs uppercase tracking-[0.16em] text-sky-100">Prodi Sistem Informasi</p>
              </div>
            </div>
            <h1 class="mt-14 font-display text-4xl font-extrabold leading-tight xl:text-[2.75rem]">Pantau kinerja & prestasi mahasiswa.</h1>
            <p class="mt-4 max-w-md text-base leading-relaxed text-sky-100">Masuk untuk mengelola data mahasiswa, prestasi, dan laporan kinerja Program Studi Sistem Informasi.</p>
          </div>
          <div class="space-y-4 text-base text-sky-50">
            <div class="flex items-center gap-3"><span class="grid h-9 w-9 place-items-center rounded-xl bg-white/15">${icon('users','h-5 w-5')}</span><span>Kelola data mahasiswa</span></div>
            <div class="flex items-center gap-3"><span class="grid h-9 w-9 place-items-center rounded-xl bg-white/15">${icon('trophy','h-5 w-5')}</span><span>Catat prestasi akademik & non-akademik</span></div>
            <div class="flex items-center gap-3"><span class="grid h-9 w-9 place-items-center rounded-xl bg-white/15">${icon('chart','h-5 w-5')}</span><span>Lihat statistik dan laporan</span></div>
          </div>
        </div>

        <div class="flex items-center p-6 sm:p-10 lg:p-14">
          <div class="w-full">
            <div class="mb-8 flex items-center gap-3 lg:hidden">
              <span class="grid h-11 w-11 place-items-center rounded-xl bg-sky-500">
                <svg viewBox="0 0 24 24" fill="none" class="h-6 w-6"><path d="M4 16l4-5 3.2 3L16 8l4 8" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16" cy="8" r="2.2" fill="#fbbf24" stroke="#fff" stroke-width="1.4"/></svg>
              </span>
              <div>
                <p class="font-display text-base font-extrabold tracking-tight text-slate-900">SIMPRESI</p>
                <p class="text-[10px] uppercase tracking-[0.14em] text-slate-500">Prodi Sistem Informasi</p>
              </div>
            </div>

            <p class="text-xs font-bold uppercase tracking-[0.16em] text-sky-600">Selamat datang</p>
            <h2 id="authTitle" class="mt-2 font-display text-3xl font-extrabold text-slate-900">Masuk ke akun Anda</h2>
            <p id="authSubtitle" class="mt-1.5 text-base text-slate-500">Gunakan akun dosen/staf untuk melanjutkan.</p>

            <div class="mt-8 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1.5">
              <button type="button" id="tabLogin" class="rounded-lg bg-white px-3 py-2.5 text-base font-semibold text-slate-900 shadow-sm">Masuk</button>
              <button type="button" id="tabRegister" class="rounded-lg px-3 py-2.5 text-base font-semibold text-slate-500 hover:text-slate-700">Buat Akun</button>
            </div>

            <form id="loginForm" class="mt-8 space-y-5">
              <label class="block">
                <span class="mb-2 block text-sm font-semibold text-slate-600">Username</span>
                <input name="username" required autocomplete="username" placeholder="Masukkan username"
                  class="h-13 w-full rounded-xl bg-slate-100 px-4 text-base text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-2 focus:ring-sky-100" />
              </label>
              <label class="block">
                <span class="mb-2 block text-sm font-semibold text-slate-600">Password</span>
                <input name="password" type="password" required autocomplete="current-password" placeholder="Masukkan password"
                  class="h-13 w-full rounded-xl bg-slate-100 px-4 text-base text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-2 focus:ring-sky-100" />
              </label>
              <p id="loginError" class="hidden rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600"></p>
              <button type="submit" class="inline-flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 text-base font-semibold text-white transition hover:bg-sky-600">
                Masuk
              </button>
            </form>

            <form id="registerForm" class="mt-8 hidden space-y-5">
              <label class="block">
                <span class="mb-2 block text-sm font-semibold text-slate-600">Nama Lengkap</span>
                <input name="name" required maxlength="60" placeholder="Nama dosen/staf"
                  class="h-13 w-full rounded-xl bg-slate-100 px-4 text-base text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-2 focus:ring-sky-100" />
              </label>
              <label class="block">
                <span class="mb-2 block text-sm font-semibold text-slate-600">Username</span>
                <input name="username" required minlength="3" maxlength="30" autocomplete="username" placeholder="Buat username"
                  class="h-13 w-full rounded-xl bg-slate-100 px-4 text-base text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-2 focus:ring-sky-100" />
              </label>
              <label class="block">
                <span class="mb-2 block text-sm font-semibold text-slate-600">Password</span>
                <input name="password" type="password" required minlength="6" autocomplete="new-password" placeholder="Minimal 6 karakter"
                  class="h-13 w-full rounded-xl bg-slate-100 px-4 text-base text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-2 focus:ring-sky-100" />
              </label>
              <label class="block">
                <span class="mb-2 block text-sm font-semibold text-slate-600">Konfirmasi Password</span>
                <input name="confirm" type="password" required minlength="6" autocomplete="new-password" placeholder="Ulangi password"
                  class="h-13 w-full rounded-xl bg-slate-100 px-4 text-base text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-2 focus:ring-sky-100" />
              </label>
              <p id="registerError" class="hidden rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600"></p>
              <button type="submit" class="inline-flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 text-base font-semibold text-white transition hover:bg-sky-600">
                Buat Akun
              </button>
            </form>

            <div class="mt-6 rounded-xl bg-slate-50 px-5 py-4">
              <p class="text-sm font-semibold text-slate-600">Akun demo</p>
              <p class="mt-1 text-sm text-slate-500">Username: <span class="font-semibold text-slate-700">admin</span> &nbsp;|&nbsp; Password: <span class="font-semibold text-slate-700">admin123</span></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>`;

  const tabLogin = document.getElementById('tabLogin');
  const tabRegister = document.getElementById('tabRegister');
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const loginError = document.getElementById('loginError');
  const registerError = document.getElementById('registerError');
  const title = document.getElementById('authTitle');
  const subtitle = document.getElementById('authSubtitle');

  function showTab(tab) {
    const isLogin = tab === 'login';
    loginForm.classList.toggle('hidden', !isLogin);
    registerForm.classList.toggle('hidden', isLogin);
    tabLogin.className = `rounded-lg px-3 py-2.5 text-base font-semibold ${isLogin ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`;
    tabRegister.className = `rounded-lg px-3 py-2.5 text-base font-semibold ${!isLogin ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`;
    title.textContent = isLogin ? 'Masuk ke akun Anda' : 'Buat akun baru';
    subtitle.textContent = isLogin ? 'Gunakan akun dosen/staf untuk melanjutkan.' : 'Daftarkan akun untuk mengelola SIMPRESI.';
    loginError.classList.add('hidden');
    registerError.classList.add('hidden');
  }

  tabLogin.addEventListener('click', () => showTab('login'));
  tabRegister.addEventListener('click', () => showTab('register'));

  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(loginForm).entries());
    const result = login(data.username, data.password);
    if (!result.ok) {
      loginError.textContent = result.message;
      loginError.classList.remove('hidden');
      return;
    }
    location.hash = '#/dashboard';
  });

  registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(registerForm).entries());
    if (data.password !== data.confirm) {
      registerError.textContent = 'Konfirmasi password tidak sama.';
      registerError.classList.remove('hidden');
      return;
    }
    const result = registerUser(data);
    if (!result.ok) {
      registerError.textContent = result.message;
      registerError.classList.remove('hidden');
      return;
    }
    location.hash = '#/dashboard';
  });
}
