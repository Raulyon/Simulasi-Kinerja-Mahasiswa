import { getAllStudents, getProfile, isLoggedIn, profileInitials, getRole, ROLES, ROLE_LABELS } from './store';
import { avatar, escapeHtml, initChartHovers, animateCounts } from './ui';
import { icon } from './icons';
import { setupGlobalActions, openLoginModal } from './modal';
import { pageDashboard } from './pages/dashboard';
import { pageMahasiswa } from './pages/mahasiswa';
import { pageStudentDetail } from './pages/detail';
import { pagePrestasi } from './pages/prestasi';
import { pagePrestasiDetail } from './pages/prestasiDetail';
import { pageStatistik } from './pages/statistik';
import { pageNotFound } from './pages/notfound';
import { pageProfile } from './pages/profile';
import { pagePengajuan } from './pages/pengajuan';
import { pageValidasi } from './pages/validasi';
import { pageAkun } from './pages/akun';
import { LEVEL_COLOR } from './shared';

const PRESTASI_LEVELS = [
  { label: 'Internasional', level: 'Internasional' },
  { label: 'Nasional', level: 'Nasional' },
  { label: 'Lokal', level: 'Universitas' },
  { label: 'Fakultas', level: 'Fakultas' },
];

const NAV = [
  { key: 'dashboard', href: '#/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { key: 'pengajuan', href: '#/pengajuan', label: 'Pengajuan Prestasi', icon: 'cert' },
  { key: 'mahasiswa', href: '#/mahasiswa', label: 'Data Mahasiswa', icon: 'users' },
  { key: 'prestasi', href: '#/prestasi', label: 'Prestasi', icon: 'trophy', children: PRESTASI_LEVELS },
  { key: 'validasi', href: '#/validasi', label: 'Validasi', icon: 'check' },
  { key: 'akun', href: '#/akun', label: 'Kelola Akun', icon: 'users' },
  { key: 'statistik', href: '#/statistik', label: 'Statistik', icon: 'chart' },
  { key: 'profil', href: '#/profil', label: 'Profil', icon: 'users' },
];

// Menu yang boleh diakses tiap peran.
const NAV_BY_ROLE = {
  [ROLES.MAHASISWA]: ['dashboard', 'pengajuan', 'mahasiswa', 'prestasi', 'statistik', 'profil'],
  [ROLES.STAFF_TU]: ['dashboard', 'mahasiswa', 'prestasi', 'validasi', 'akun', 'statistik', 'profil'],
  [ROLES.DOSEN]: ['dashboard', 'mahasiswa', 'prestasi', 'validasi', 'statistik', 'profil'],
  [ROLES.KAPRODI]: ['dashboard', 'mahasiswa', 'prestasi', 'statistik', 'profil'],
};

function allowedNav(role) {
  return NAV_BY_ROLE[role] ?? NAV_BY_ROLE[ROLES.KAPRODI];
}

function navForRole(role) {
  const allowed = allowedNav(role);
  return NAV.filter((item) => allowed.includes(item.key)).map((item) =>
    item.key === 'validasi'
      ? { ...item, label: role === ROLES.DOSEN ? 'Validasi Dosen' : 'Validasi Staff TU' }
      : item,
  );
}

function routeKey(path) {
  if (path === '/' || path === '/dashboard') return 'dashboard';
  if (path === '/pengajuan') return 'pengajuan';
  if (path === '/mahasiswa' || path.startsWith('/mahasiswa/')) return 'mahasiswa';
  if (path === '/prestasi' || path.startsWith('/prestasi/')) return 'prestasi';
  if (path === '/validasi') return 'validasi';
  if (path === '/akun') return 'akun';
  if (path === '/statistik') return 'statistik';
  if (path === '/profil') return 'profil';
  return null;
}

function parseRoute() {
  const raw = location.hash.replace(/^#/, '') || '/';
  const [pathPart, qs] = raw.split('?');
  return { path: pathPart || '/', params: new URLSearchParams(qs || '') };
}

function go(path) {
  location.hash = `#${path}`;
}

function getMeta(path) {
  if (path === '/' || path === '/dashboard')
    return { active: 'dashboard', title: 'Dashboard Kinerja' };
  if (path === '/pengajuan') return { active: 'pengajuan', title: 'Pengajuan Prestasi' };
  if (path === '/mahasiswa') return { active: 'mahasiswa', title: 'Data Mahasiswa' };
  if (path.startsWith('/mahasiswa/')) return { active: 'mahasiswa', title: 'Profil Mahasiswa' };
  if (path === '/prestasi') return { active: 'prestasi', title: 'Prestasi Mahasiswa' };
  if (path.startsWith('/prestasi/')) return { active: 'prestasi', title: 'Detail Prestasi' };
  if (path === '/validasi') return { active: 'validasi', title: 'Validasi Pengajuan' };
  if (path === '/akun') return { active: 'akun', title: 'Kelola Akun' };
  if (path === '/statistik') return { active: 'statistik', title: 'Statistik & Laporan' };
  if (path === '/profil') return { active: 'profil', title: 'Profil' };
  if (path === '/login') return { active: 'login', title: 'Masuk' };
  return { active: '', title: 'Tidak ditemukan' };
}

// Warna chip ikon tiap menu (5 warna palet). Ditulis lengkap agar terbaca Tailwind.
const NAV_TONE = {
  dashboard: 'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-100',
  pengajuan: 'bg-teal-50 text-teal-600 group-hover:bg-teal-100',
  mahasiswa: 'bg-violet-50 text-violet-600 group-hover:bg-violet-100',
  prestasi: 'bg-amber-50 text-amber-600 group-hover:bg-amber-100',
  validasi: 'bg-teal-50 text-teal-600 group-hover:bg-teal-100',
  akun: 'bg-rose-50 text-rose-600 group-hover:bg-rose-100',
  statistik: 'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-100',
  profil: 'bg-violet-50 text-violet-600 group-hover:bg-violet-100',
};

function logoMark(size = 'h-10 w-10', iconSize = 'h-5 w-5') {
  return `<span class="brand-grad grid ${size} shrink-0 place-items-center rounded-xl  ">
    <svg viewBox="0 0 24 24" fill="none" class="${iconSize}"><path d="M4 16l4-5 3.2 3L16 8l4 8" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16" cy="8" r="2.2" fill="#bae6fd"/></svg>
  </span>`;
}

function avatarBubble(profile, initials, cls = 'h-10 w-10') {
  return `<span class="brand-grad grid ${cls} shrink-0 place-items-center overflow-hidden rounded-full text-xs font-bold text-white   ">${
    profile.photo
      ? `<img src="${escapeHtml(profile.photo)}" alt="Foto profil" class="h-full w-full object-cover" />`
      : escapeHtml(initials)
  }</span>`;
}

// Tampilan untuk pengunjung yang belum masuk: hanya dashboard, tanpa navbar/sidebar.
// Satu-satunya cara masuk adalah menekan ikon profil di kanan atas.
function guestShell() {
  return `
  <div class="min-h-screen">
    <header class="glass-header sticky top-0 z-30   no-print">
      <div class="mx-auto flex w-full max-w-none items-center gap-3 px-3 py-3 sm:px-6 lg:px-8">
        ${logoMark('h-10 w-10', 'h-5 w-5')}
        <div class="min-w-0">
          <p class="font-display text-[15px] font-extrabold leading-tight tracking-tight text-slate-900">SIMPRESI</p>
          <p class="truncate text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">Prodi Sistem Informasi</p>
        </div>

        <div class="ml-auto flex items-center gap-3">
          <span class="hidden items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-[11px] font-semibold text-slate-500 sm:inline-flex">
            <span class="h-1.5 w-1.5 rounded-full bg-amber-400"></span>Tampilan publik
          </span>
          <button type="button" data-action="login" aria-label="Masuk ke akun" title="Masuk"
            class="group relative grid h-10 w-10 place-items-center rounded-full bg-white text-indigo-600    transition duration-200 hover:scale-105 hover:bg-indigo-600 hover:text-white   ">
            ${icon('user', 'h-5 w-5')}
            <span class="pointer-events-none absolute right-0 top-12 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white opacity-0  transition group-hover:opacity-100">Masuk</span>
          </button>
        </div>
      </div>
    </header>

    <main id="page" class="@container mx-auto w-full min-w-0 max-w-none px-3 pb-10 pt-5 min-[400px]:px-4 sm:px-6 sm:pt-7 lg:px-8 lg:pt-9"></main>

    <footer class="mx-auto max-w-none px-4 pb-8 text-center text-[11px] text-slate-400 sm:px-6 lg:px-8">
      SIMPRESI · Sistem Informasi Kinerja &amp; Prestasi Mahasiswa
    </footer>

    <div id="modal-root"></div>
    <div id="toast-root" class="pointer-events-none fixed bottom-6 right-6 z-[60] flex flex-col gap-2"></div>
  </div>`;
}

function shell(meta) {
  if (!isLoggedIn()) return guestShell();

  const currentLevel = new URLSearchParams(location.hash.split('?')[1] ?? '').get('level');
  const profile = getProfile();
  const initials = profileInitials(profile.name);
  const role = getRole();
  const roleLabel = ROLE_LABELS[role] ?? 'Pengguna';
  const canSubmit = role === ROLES.MAHASISWA;
  const allowed = allowedNav(role);

  const nav = navForRole(role).map((item) => {
    const active = item.key === meta.active;
    const chip = active ? 'bg-white/20 text-white' : NAV_TONE[item.key];
    const parentLink = `<a href="${item.href}" data-nav class="sb-item group flex flex-1 items-center gap-3 rounded-xl px-2.5 py-2 text-sm font-semibold transition duration-200 ${ active ? 'bg-indigo-600 text-white  ' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900' }">
      <span class="sb-chip grid h-8 w-8 shrink-0 place-items-center rounded-lg transition ${chip}">${icon(item.icon, 'h-[17px] w-[17px]')}</span>
      <span class="truncate">${item.label}</span>
    </a>`;

    if (!item.children) return parentLink;

    const expanded = active || Boolean(currentLevel);
    const children = item.children
      .map((child) => {
        const childActive = currentLevel === child.level;
        const color = LEVEL_COLOR[child.level] ?? '#737373';
        return `<a href="#/prestasi?level=${encodeURIComponent(child.level)}" data-nav class="sb-child flex min-h-[2.5rem] items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition ${ childActive ? 'bg-indigo-50 font-semibold text-indigo-700' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900' }">
          <span class="h-2.5 w-2.5 shrink-0 rounded-full  " style="background:${color}"></span>${child.label}
        </a>`;
      })
      .join('');

    return `<div>
      <div class="flex items-center gap-1">
        ${parentLink}
        <button type="button" data-toggle-submenu="${item.key}" aria-label="Buka submenu ${item.label}"
          class="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-slate-400 transition duration-200 hover:bg-slate-100 hover:text-slate-700 ${ expanded ? 'rotate-180' : '' }">
          ${icon('chevronDown', 'h-4 w-4')}
        </button>
      </div>
      <div data-submenu="${item.key}" class="${expanded ? '' : 'hidden'} ml-5 mt-1 space-y-0.5   pl-3 pr-1">
        ${children}
      </div>
    </div>`;
  }).join('');

  return `
  <div class="min-h-screen">
    <div id="sidebarBackdrop" class="fixed inset-0 z-40 hidden bg-slate-900/50  lg:hidden"></div>

    <aside id="sidebar" class="glass-nav scrollbar-none fixed inset-y-0 left-0 z-50 flex w-72 max-w-[86vw] -translate-x-full flex-col overflow-y-auto transition-transform duration-300 lg:w-[var(--sb-w)] lg:translate-x-0">
      <a href="#/dashboard" data-nav class="sb-logo flex items-center gap-3 px-5 py-5">
        ${logoMark('h-11 w-11', 'h-6 w-6')}
        <div>
          <p class="font-display text-[16px] font-extrabold tracking-tight text-slate-900">SIMPRESI</p>
          <p class="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">Prodi Sistem Informasi</p>
        </div>
      </a>

      <div class="px-3.5">
        <p class="sb-label px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Menu Utama</p>
        <nav class="sb-nav flex flex-col gap-1">${nav}</nav>
      </div>

      ${
        allowed.includes('statistik')
          ? `<div class="sb-promo mt-6 px-3.5">
        <div class="relative overflow-hidden rounded-2xl bg-teal-500 p-4 text-white  ">
          <span class="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-white/15"></span>
          <span class="relative grid h-8 w-8 place-items-center rounded-lg bg-white/20">${icon('sparkles', 'h-4 w-4')}</span>
          <p class="relative mt-2.5 text-xs font-bold">Butuh rekap cepat?</p>
          <p class="relative mt-1 text-[11px] leading-relaxed text-white/80">Unduh laporan prestasi dan kinerja mahasiswa dalam format CSV.</p>
          <a href="#/statistik" data-nav class="relative mt-3 inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-bold text-indigo-700 transition hover:bg-indigo-50">Buka Statistik ${icon('arrowRight', 'h-3 w-3')}</a>
        </div>
      </div>`
          : ''
      }

      <div class="sb-foot mt-auto p-3.5">
        <div class="flex items-center gap-3 rounded-2xl bg-slate-50 p-2.5">
          <a href="#/profil" data-nav class="flex min-w-0 flex-1 items-center gap-3 rounded-xl p-1 transition hover:bg-white">
            ${avatarBubble(profile, initials, 'h-9 w-9')}
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-bold text-slate-900">${escapeHtml(profile.name)}</p>
              <p class="truncate text-[11px] text-slate-500">${escapeHtml(roleLabel)}</p>
            </div>
          </a>
          <button type="button" data-action="logout" aria-label="Keluar" title="Keluar" class="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-slate-400 transition hover:bg-rose-50 hover:text-rose-600">${icon('logout', 'h-[18px] w-[18px]')}</button>
        </div>
      </div>
    </aside>

    <div class="min-w-0 lg:pl-[var(--sb-w)]">
      <header class="glass-header sticky top-0 z-30   no-print">
        <div class="flex w-full items-center gap-2 px-3 py-3 min-[400px]:gap-3 min-[400px]:px-4 sm:px-6 lg:px-8">
          <button id="menuBtn" class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-slate-600   transition hover:bg-slate-50 lg:hidden" aria-label="Buka menu">
            ${icon('menu', 'h-5 w-5')}
          </button>

          <div class="hidden shrink-0 sm:block">
            <p class="text-[10px] font-bold uppercase tracking-[0.16em] text-indigo-500">SIMPRESI</p>
            <h1 class="truncate font-display text-lg font-bold leading-tight text-slate-900">${meta.title}</h1>
          </div>

          <div class="relative ml-auto min-w-0 w-full max-w-md">
            <span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">${icon('search', 'h-4 w-4')}</span>
            <input id="globalSearch" type="search" autocomplete="off" placeholder="Cari mahasiswa (nama atau NIM)"
              class="h-10 w-full rounded-xl bg-white pl-10 pr-3 text-sm text-slate-700    transition placeholder:text-slate-400  " />
            <div id="globalResults" class="absolute left-0 right-0 top-12 z-40 hidden overflow-hidden rounded-xl bg-white   "></div>
          </div>

          ${
            canSubmit
              ? `<button type="button" data-action="add-achievement" class="hidden h-10 shrink-0 items-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white   transition hover:-translate-y-0.5 hover:bg-indigo-700 md:inline-flex">
            ${icon('plus', 'h-4 w-4')}<span>Ajukan Prestasi</span>
          </button>

          <button type="button" data-action="add-achievement" aria-label="Ajukan prestasi" class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-indigo-600 text-white   transition hover:bg-indigo-700 md:hidden">${icon('plus', 'h-5 w-5')}</button>`
              : ''
          }

          <div class="relative shrink-0" data-menu-root>
            <button type="button" data-menu-btn aria-label="Menu profil" aria-haspopup="true"
              class="flex items-center gap-2 rounded-full bg-white p-1 pr-2   transition  sm:pr-3">
              ${avatarBubble(profile, initials, 'h-8 w-8')}
              <span class="hidden min-w-0 text-left sm:block">
                <span class="block max-w-[8.5rem] truncate text-xs font-bold leading-tight text-slate-800">${escapeHtml(profile.name)}</span>
                <span class="block max-w-[8.5rem] truncate text-[10px] leading-tight text-slate-400">${escapeHtml(roleLabel)}</span>
              </span>
              <span class="hidden text-slate-400 sm:block">${icon('chevronDown', 'h-3.5 w-3.5')}</span>
            </button>
            <div data-menu-panel class="menu-pop absolute right-0 top-12 z-40 hidden w-60 overflow-hidden rounded-2xl bg-white p-1.5   ">
              <div class="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                ${avatarBubble(profile, initials, 'h-10 w-10')}
                <div class="min-w-0">
                  <p class="truncate text-sm font-bold text-slate-900">${escapeHtml(profile.name)}</p>
                  <span class="mt-0.5 inline-flex rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-700">${escapeHtml(roleLabel)}</span>
                </div>
              </div>
              <a href="#/profil" data-nav class="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900">${icon('user', 'h-4 w-4 text-violet-500')} Profil Saya</a>
              <button type="button" data-action="logout" class="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50">${icon('logout', 'h-4 w-4')} Keluar</button>
            </div>
          </div>
        </div>
      </header>

      <main id="page" class="@container mx-auto w-full min-w-0 max-w-none px-3 pb-8 pt-5 min-[400px]:px-4 sm:px-6 sm:pt-7 lg:px-8 lg:pb-10 lg:pt-9"></main>
    </div>

    <div id="modal-root"></div>
    <div id="toast-root" class="pointer-events-none fixed bottom-6 right-6 z-[60] flex flex-col gap-2"></div>
  </div>`;
}

function bindShell() {
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebarBackdrop');
  const menuBtn = document.getElementById('menuBtn');
  const openSidebar = () => {
    sidebar?.classList.remove('-translate-x-full');
    backdrop?.classList.remove('hidden');
  };
  const closeSidebar = () => {
    sidebar?.classList.add('-translate-x-full');
    backdrop?.classList.add('hidden');
  };
  menuBtn?.addEventListener('click', openSidebar);

  // Menu profil (dropdown) di kanan atas.
  document.querySelectorAll('[data-menu-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const panel = btn.closest('[data-menu-root]')?.querySelector('[data-menu-panel]');
      panel?.classList.toggle('hidden');
    });
  });
  document.querySelectorAll('[data-menu-panel] a[data-nav]').forEach((a) =>
    a.addEventListener('click', () => a.closest('[data-menu-panel]')?.classList.add('hidden')),
  );
  backdrop?.addEventListener('click', closeSidebar);
  document.querySelectorAll('#sidebar a[data-nav]').forEach((a) => a.addEventListener('click', closeSidebar));

  document.querySelectorAll('[data-toggle-submenu]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const panel = document.querySelector(`[data-submenu="${btn.dataset.toggleSubmenu}"]`);
      if (!panel) return;
      const hidden = panel.classList.toggle('hidden');
      btn.classList.toggle('rotate-180', !hidden);
    });
  });

  const input = document.getElementById('globalSearch');
  const results = document.getElementById('globalResults');
  if (!input || !results) return;

  const renderDropdown = (raw) => {
    const q = raw.trim().toLowerCase();
    if (!q) {
      results.classList.add('hidden');
      return;
    }
    const matches = getAllStudents()
      .filter((s) => s.name.toLowerCase().includes(q) || s.nim.includes(q))
      .slice(0, 6);

    if (!matches.length) {
      results.innerHTML = `<div class="px-4 py-6 text-center text-sm text-slate-500">Tidak ada mahasiswa yang cocok.</div>`;
      results.classList.remove('hidden');
      return;
    }

    results.innerHTML =
      matches
        .map(
          (s) => `<button type="button" data-nim="${s.nim}" class="flex w-full items-center gap-3 px-3 py-2.5 text-left transition hover:bg-indigo-50/60">
            ${avatar(s, 'sm')}
            <span class="min-w-0 flex-1">
              <span class="block truncate text-sm font-semibold text-slate-800">${escapeHtml(s.name)}</span>
              <span class="block text-[11px] text-slate-400">${s.nim} • Angkatan ${s.angkatan} • IPK ${s.ipk.toFixed(2)}</span>
            </span>
            <span class="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-600">#${s.rank ?? '-'}</span>
          </button>`,
        )
        .join('') +
      `<button type="button" data-all class="flex w-full items-center justify-center gap-1   bg-slate-50 px-3 py-2.5 text-xs font-semibold text-indigo-600 transition hover:bg-slate-100">Lihat semua hasil ${icon(
        'arrowRight',
        'h-3.5 w-3.5',
      )}</button>`;
    results.classList.remove('hidden');
  };

  input.addEventListener('input', (e) => renderDropdown(e.target.value));
  input.addEventListener('focus', () => {
    if (input.value.trim()) renderDropdown(input.value);
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      go(`/mahasiswa?q=${encodeURIComponent(input.value.trim())}`);
    }
  });
  results.addEventListener('mousedown', (e) => {
    const item = e.target.closest('[data-nim]');
    if (item) {
      e.preventDefault();
      go(`/mahasiswa/${item.dataset.nim}`);
      return;
    }
    if (e.target.closest('[data-all]')) {
      e.preventDefault();
      go(`/mahasiswa?q=${encodeURIComponent(input.value.trim())}`);
    }
  });
  input.addEventListener('blur', () => setTimeout(() => results.classList.add('hidden'), 150));
}

function routePage(path, params) {
  if (path === '/' || path === '/dashboard') return pageDashboard();
  if (path === '/pengajuan') return pagePengajuan();
  if (path === '/mahasiswa') return pageMahasiswa(params);
  if (path.startsWith('/mahasiswa/')) return pageStudentDetail(decodeURIComponent(path.slice('/mahasiswa/'.length)));
  if (path === '/prestasi') return pagePrestasi(params);
  if (path.startsWith('/prestasi/')) return pagePrestasiDetail(decodeURIComponent(path.slice('/prestasi/'.length)));
  if (path === '/validasi') return pageValidasi();
  if (path === '/akun') return pageAkun();
  if (path === '/statistik') return pageStatistik();
  if (path === '/profil') return pageProfile();
  return pageNotFound();
}

function isPublicPath(path) {
  return path === '/' || path === '/dashboard';
}

function render() {
  let { path, params } = parseRoute();
  const loggedIn = isLoggedIn();
  let openLogin = false;

  // "/login" tidak lagi halaman sendiri: login dilakukan lewat ikon profil (modal).
  if (path === '/login') {
    openLogin = !loggedIn;
    path = '/dashboard';
    history.replaceState(null, '', '#/dashboard');
  }

  // Pengunjung yang belum masuk hanya boleh melihat dashboard.
  if (!loggedIn && !isPublicPath(path)) {
    path = '/dashboard';
    params = new URLSearchParams();
    history.replaceState(null, '', '#/dashboard');
  }

  // Batasi akses halaman sesuai peran pengguna.
  if (loggedIn) {
    const key = routeKey(path);
    if (key && !allowedNav(getRole()).includes(key)) {
      location.hash = '#/dashboard';
      return;
    }
  }

  document.getElementById('app').innerHTML = shell(getMeta(path));
  bindShell();
  window.scrollTo(0, 0);
  routePage(path, params);
  initChartHovers(document);
  animateCounts(document);
  if (openLogin) openLoginModal();
}

function init() {
  setupGlobalActions(render);
  window.addEventListener('hashchange', render);

  // Tutup dropdown profil saat klik di luar / tekan Escape.
  document.addEventListener('click', (e) => {
    document.querySelectorAll('[data-menu-panel]').forEach((panel) => {
      if (!panel.closest('[data-menu-root]')?.contains(e.target)) panel.classList.add('hidden');
    });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') document.querySelectorAll('[data-menu-panel]').forEach((p) => p.classList.add('hidden'));
  });

  if (!location.hash) history.replaceState(null, '', '#/dashboard');
  render();
}

init();
