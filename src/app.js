import { getAllStudents, getProfile, isLoggedIn, profileInitials } from './store';
import { avatar, escapeHtml, initChartHovers } from './ui';
import { icon } from './icons';
import { setupGlobalActions } from './modal';
import { pageDashboard } from './pages/dashboard';
import { pageMahasiswa } from './pages/mahasiswa';
import { pageStudentDetail } from './pages/detail';
import { pagePrestasi } from './pages/prestasi';
import { pagePrestasiDetail } from './pages/prestasiDetail';
import { pageStatistik } from './pages/statistik';
import { pageNotFound } from './pages/notfound';
import { pageLogin } from './pages/login';
import { pageProfile } from './pages/profile';
import { LEVEL_COLOR } from './shared';

const PRESTASI_LEVELS = [
  { label: 'Internasional', level: 'Internasional' },
  { label: 'Nasional', level: 'Nasional' },
  { label: 'Lokal', level: 'Universitas' },
  { label: 'Fakultas', level: 'Fakultas' },
];

const NAV = [
  { key: 'dashboard', href: '#/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { key: 'mahasiswa', href: '#/mahasiswa', label: 'Data Mahasiswa', icon: 'users' },
  { key: 'prestasi', href: '#/prestasi', label: 'Prestasi', icon: 'trophy', children: PRESTASI_LEVELS },
  { key: 'statistik', href: '#/statistik', label: 'Statistik', icon: 'chart' },
  { key: 'profil', href: '#/profil', label: 'Profil Dosen', icon: 'users' },
];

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
  if (path === '/mahasiswa') return { active: 'mahasiswa', title: 'Data Mahasiswa' };
  if (path.startsWith('/mahasiswa/')) return { active: 'mahasiswa', title: 'Profil Mahasiswa' };
  if (path === '/prestasi') return { active: 'prestasi', title: 'Prestasi Mahasiswa' };
  if (path.startsWith('/prestasi/')) return { active: 'prestasi', title: 'Detail Prestasi' };
  if (path === '/statistik') return { active: 'statistik', title: 'Statistik & Laporan' };
  if (path === '/profil') return { active: 'profil', title: 'Profil Dosen' };
  if (path === '/login') return { active: 'login', title: 'Masuk' };
  return { active: '', title: 'Tidak ditemukan' };
}

function shell(meta) {
  const currentLevel = new URLSearchParams(location.hash.split('?')[1] ?? '').get('level');
  const profile = getProfile();
  const loggedIn = isLoggedIn();
  const initials = profileInitials(profile.name);

  const nav = NAV.map((item) => {
    const active = item.key === meta.active;
    const parentLink = `<a href="${item.href}" data-nav class="group relative flex flex-1 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${ active ? 'bg-sky-50 text-sky-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900' }">
      <span class="${active ? 'text-sky-600' : 'text-slate-400 group-hover:text-sky-600'}">${icon(
        item.icon,
        'h-[18px] w-[18px]',
      )}</span>
      <span>${item.label}</span>
      ${
        active
          ? '<span class="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-sky-500"></span>'
          : ''
      }
    </a>`;

    if (!item.children) return parentLink;

    const expanded = active || Boolean(currentLevel);
    const children = item.children
      .map((child) => {
        const childActive = currentLevel === child.level;
        const color = LEVEL_COLOR[child.level] ?? '#94a3b8';
        return `<a href="#/prestasi?level=${encodeURIComponent(child.level)}" data-nav class="flex min-h-[2.75rem] items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition ${ childActive ? 'bg-sky-50 text-sky-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900' }">
          <span class="h-2.5 w-2.5 shrink-0 rounded-full" style="background:${color}"></span>${child.label}
        </a>`;
      })
      .join('');

    return `<div>
      <div class="flex items-center gap-1">
        ${parentLink}
        <button type="button" data-toggle-submenu="${item.key}" aria-label="Buka submenu ${item.label}"
          class="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 ${ expanded ? 'rotate-180' : '' }">
          ${icon('chevronDown', 'h-4 w-4')}
        </button>
      </div>
      <div data-submenu="${item.key}" class="${expanded ? '' : 'hidden'} mt-1.5 space-y-1 pl-6 pr-1">
        ${children}
      </div>
    </div>`;
  }).join('');

  return `
  <div class="min-h-screen">
    <div id="sidebarBackdrop" class="fixed inset-0 z-40 hidden bg-slate-900/50 backdrop-blur-sm lg:hidden"></div>

    <aside id="sidebar" class="glass-nav fixed inset-y-0 left-0 z-50 flex w-72 max-w-[86vw] -translate-x-full flex-col overflow-y-auto transition-transform duration-300 lg:w-64 lg:translate-x-0 2xl:w-72">
      <div class="flex items-center gap-3 px-5 py-5">
        <span class="grid h-11 w-11 place-items-center rounded-xl bg-sky-500">
          <svg viewBox="0 0 24 24" fill="none" class="h-6 w-6"><path d="M4 16l4-5 3.2 3L16 8l4 8" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16" cy="8" r="2.2" fill="#fbbf24" stroke="#fff" stroke-width="1.4"/></svg>
        </span>
        <div>
          <p class="font-display text-[15px] font-extrabold tracking-tight text-slate-900">SIMPRESI</p>
          <p class="text-[10px] uppercase tracking-[0.14em] text-slate-500">Prodi Sistem Informasi</p>
        </div>
      </div>

      <div class="px-4">
        <p class="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">Menu Utama</p>
        <nav class="flex flex-col gap-1">${nav}</nav>
      </div>

      <div class="mt-6 px-4">
        <div class="rounded-xl bg-sky-50 p-4">
          <span class="grid h-8 w-8 place-items-center rounded-lg bg-sky-100 text-sky-600">${icon(
            'sparkles',
            'h-4 w-4',
          )}</span>
          <p class="mt-2 text-xs font-semibold text-slate-900">Butuh rekap cepat?</p>
          <p class="mt-1 text-[11px] leading-relaxed text-slate-600">Unduh laporan prestasi dan kinerja mahasiswa dalam format CSV.</p>
          <a href="#/statistik" data-nav class="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700 hover:text-sky-600">Buka Statistik ${icon(
            'arrowRight',
            'h-3 w-3',
          )}</a>
        </div>
      </div>

      <div class="mt-auto border-t border-slate-100 p-4">
        <a href="#/profil" data-nav class="flex items-center gap-3 rounded-xl bg-slate-50 p-3 transition hover:bg-slate-100">
          <span class="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full bg-sky-500 text-xs font-bold text-white">${profile.photo ? `<img src="${escapeHtml(profile.photo)}" alt="Foto profil" class="h-full w-full object-cover" />` : escapeHtml(initials)}</span>
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-semibold text-slate-900">${escapeHtml(profile.name)}</p>
            <p class="truncate text-[11px] text-slate-500">${escapeHtml(profile.role)}</p>
          </div>
        </a>
        <div class="mt-2 flex gap-2">
          <a href="#/profil" data-nav class="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-slate-100 px-2 py-2 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-200">
            ${icon('users', 'h-3.5 w-3.5')} Profil
          </a>
          <button type="button" data-action="logout" class="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-slate-100 px-2 py-2 text-[11px] font-semibold text-rose-600 transition hover:bg-rose-50">Keluar</button>
        </div>
      </div>
    </aside>

    <div class="min-w-0 lg:pl-64 2xl:pl-72">
      <header class="sticky top-0 z-30 border-b border-slate-100 bg-white no-print">
        <div class="flex w-full items-center gap-2 px-3 py-3 min-[400px]:gap-3 min-[400px]:px-4 sm:px-6 lg:px-8">
          <button id="menuBtn" class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-600 lg:hidden" aria-label="Buka menu">
            ${icon('menu', 'h-5 w-5')}
          </button>

          <div class="hidden shrink-0 sm:block">
            <p class="text-[10px] font-bold uppercase tracking-[0.16em] text-indigo-500">SIMPRESI</p>
            <h1 class="truncate font-display text-lg font-bold leading-tight text-slate-900">${meta.title}</h1>
          </div>

          <div class="relative ml-auto min-w-0 w-full max-w-md">
            <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">${icon(
              'search',
              'h-4 w-4',
            )}</span>
            <input id="globalSearch" type="search" autocomplete="off" placeholder="Cari mahasiswa (nama atau NIM)."
              class="h-10 w-full rounded-xl bg-slate-100 pl-9 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100" />
            <div id="globalResults" class="absolute left-0 right-0 top-12 hidden overflow-hidden rounded-xl bg-slate-50"></div>
          </div>

          <button type="button" data-action="add-achievement" class="hidden h-10 shrink-0 items-center gap-2 rounded-xl bg-[#096b9b] px-4 text-sm font-semibold text-white transition hover:bg-[#085c85] md:inline-flex">
            ${icon('plus', 'h-4 w-4')}<span>Tambah Prestasi</span>
          </button>

          <button type="button" data-action="add-achievement" aria-label="Tambah prestasi" class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#096b9b] text-white transition hover:bg-[#085c85] md:hidden">${icon('plus', 'h-5 w-5')}</button>

          <button type="button" data-action="logout" class="hidden h-10 shrink-0 items-center gap-2 rounded-xl bg-slate-100 px-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-200 sm:inline-flex">Keluar</button>

          <a href="#/profil" data-nav class="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-sky-500 text-xs font-bold text-white" aria-label="Profil" title="Profil">${profile.photo ? `<img src="${escapeHtml(profile.photo)}" alt="Foto profil" class="h-full w-full object-cover" />` : escapeHtml(initials)}</a>
        </div>
      </header>

      <main id="page" class="@container mx-auto w-full min-w-0 max-w-none px-3 pb-8 pt-5 min-[400px]:px-4 sm:px-6 sm:pt-7 lg:px-8 lg:pb-10 lg:pt-10"></main>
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
          (s) => `<button type="button" data-nim="${s.nim}" class="flex w-full items-center gap-3 px-3 py-2.5 text-left transition hover:bg-slate-50">
            ${avatar(s, 'sm')}
            <span class="min-w-0 flex-1">
              <span class="block truncate text-sm font-semibold text-slate-800">${escapeHtml(s.name)}</span>
              <span class="block text-[11px] text-slate-400">${s.nim} • Angkatan ${s.angkatan} • IPK ${s.ipk.toFixed(2)}</span>
            </span>
            <span class="text-xs font-bold text-indigo-600">#${s.rank ?? '-'}</span>
          </button>`,
        )
        .join('') +
      `<button type="button" data-all class="flex w-full items-center justify-center gap-1 border-t border-slate-100 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-indigo-600 transition hover:bg-slate-100">Lihat semua hasil ${icon(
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
  if (path === '/login') return pageLogin();
  if (path === '/' || path === '/dashboard') return pageDashboard();
  if (path === '/mahasiswa') return pageMahasiswa(params);
  if (path.startsWith('/mahasiswa/')) return pageStudentDetail(decodeURIComponent(path.slice('/mahasiswa/'.length)));
  if (path === '/prestasi') return pagePrestasi(params);
  if (path.startsWith('/prestasi/')) return pagePrestasiDetail(decodeURIComponent(path.slice('/prestasi/'.length)));
  if (path === '/statistik') return pageStatistik();
  if (path === '/profil') return pageProfile();
  return pageNotFound();
}

function render() {
  const { path, params } = parseRoute();
  const loggedIn = isLoggedIn();

  if (!loggedIn && path !== '/login') {
    location.hash = '#/login';
    return;
  }
  if (loggedIn && path === '/login') {
    location.hash = '#/dashboard';
    return;
  }

  if (path === '/login') {
    document.getElementById('app').innerHTML = '';
    pageLogin();
    return;
  }

  document.getElementById('app').innerHTML = shell(getMeta(path));
  bindShell();
  window.scrollTo(0, 0);
  routePage(path, params);
  initChartHovers(document);
}

function init() {
  setupGlobalActions(render);
  window.addEventListener('hashchange', render);
  if (!location.hash) {
    history.replaceState(null, '', isLoggedIn() ? '#/dashboard' : '#/login');
  }
  render();
}

init();

