import { icon } from '../icons';

export function pageNotFound() {
  const page = document.getElementById('page');
  page.innerHTML = `
  <div class="card flex flex-col items-center justify-center gap-3 px-6 py-20 text-center">
    <span class="grid h-16 w-16 place-items-center rounded-2xl bg-indigo-50 text-indigo-500">${icon(
      'search',
      'h-7 w-7',
    )}</span>
    <h2 class="font-display text-xl font-extrabold text-slate-900">Halaman tidak ditemukan</h2>
    <p class="max-w-sm text-sm text-slate-500">Data atau halaman yang Anda cari tidak tersedia. Silakan kembali ke dashboard.</p>
    <a href="#/dashboard" data-nav class="mt-2 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700">
      ${icon('dashboard', 'h-4 w-4')} Ke Dashboard
    </a>
  </div>`;
}
