import { getAllAchievements, getAchievementsDetailed } from '../store';
import { LEVELS } from '../data';
import { avatar, categoryBadge, escapeHtml, levelBadge, rankMedal } from '../ui';
import { icon } from '../icons';
import { emptyState } from '../shared';

export function pagePrestasi(params) {
  const page = document.getElementById('page');
  const years = [...new Set(getAllAchievements().map((a) => a.year))].sort((a, b) => b - a);

  page.innerHTML = `
  <div class="space-y-3.5">
    <div class="card p-4 @xl:p-5">
      <div class="flex flex-col gap-2.5 @6xl:flex-row @6xl:items-center">
        <div class="relative min-w-0 flex-1 @6xl:min-w-[16rem]">
          <span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">${icon(
            'search',
            'h-4 w-4',
          )}</span>
          <input id="achSearch" type="search" autocomplete="off" placeholder="Cari judul prestasi, mahasiswa, bidang, atau penyelenggara…"
            class="h-11 w-full rounded-xl bg-slate-50 pl-10 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-slate-100 focus:ring-2 focus:ring-indigo-100" />
        </div>
        <div class="grid grid-cols-2 gap-2 @2xl:flex @2xl:flex-wrap @2xl:items-center">
          <select id="achCategory" class="h-11 rounded-xl bg-slate-100 px-3 text-sm font-medium text-slate-600 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100">
            <option value="">Semua Kategori</option>
            <option value="Akademik">Akademik</option>
            <option value="Non-Akademik">Non-Akademik</option>
          </select>
          <select id="achLevel" class="h-11 rounded-xl bg-slate-100 px-3 text-sm font-medium text-slate-600 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100">
            <option value="">Semua Tingkat</option>
            ${LEVELS.map((l) => `<option value="${l}">${l}</option>`).join('')}
          </select>
          <select id="achYear" class="h-11 rounded-xl bg-slate-100 px-3 text-sm font-medium text-slate-600 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100">
            <option value="">Semua Tahun</option>
            ${years.map((y) => `<option value="${y}">${y}</option>`).join('')}
          </select>
          <button type="button" data-action="export-achievements" class="inline-flex h-11 items-center gap-2 rounded-xl bg-slate-100 px-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-200">
            ${icon('download', 'h-4 w-4')} CSV
          </button>
          <button type="button" data-action="add-achievement" class="inline-flex h-11 items-center gap-2 rounded-xl bg-indigo-600 px-3.5 text-sm font-semibold text-white transition hover:bg-indigo-700">
            ${icon('plus', 'h-4 w-4')} Tambah
          </button>
        </div>
      </div>
      <p id="achCount" class="mt-2.5 text-xs font-medium text-slate-500"></p>
    </div>

    <div id="achResults"></div>
  </div>`;

  const searchEl = document.getElementById('achSearch');
  const catEl = document.getElementById('achCategory');
  const levelEl = document.getElementById('achLevel');
  const yearEl = document.getElementById('achYear');
  const countEl = document.getElementById('achCount');
  const resultsEl = document.getElementById('achResults');
  searchEl.value = params.get('q') ?? '';

  const presetLevel = params.get('level') ?? '';
  if ([...levelEl.options].some((o) => o.value === presetLevel)) levelEl.value = presetLevel;

  const apply = () => {
    const q = searchEl.value.trim().toLowerCase();
    const list = getAchievementsDetailed().filter((a) => {
      if (catEl.value && a.category !== catEl.value) return false;
      if (levelEl.value && a.level !== levelEl.value) return false;
      if (yearEl.value && String(a.year) !== yearEl.value) return false;
      if (q) {
        const hay = `${a.title} ${a.studentName} ${a.field} ${a.organizer} ${a.nim}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    countEl.textContent = `Menampilkan ${list.length} prestasi`;

    if (!list.length) {
      resultsEl.innerHTML = emptyState(
        'Prestasi tidak ditemukan',
        'Coba ubah kata kunci pencarian atau filter yang dipilih.',
      );
      return;
    }

    // Tampilan kartu untuk layar kecil (tanpa geser kiri-kanan)
    const cards = list
      .map(
        (a) => `<div class="rounded-xl bg-slate-50 p-4">
          <div class="flex items-start gap-3">
            <span class="mt-0.5 shrink-0">${rankMedal(a.rank)}</span>
            <div class="min-w-0 flex-1">
              <button type="button" data-detail-ach="${a.id}" class="block w-full text-left text-sm font-semibold leading-snug text-slate-800">${escapeHtml(a.title)}</button>
              <p class="mt-0.5 text-[11px] text-slate-400">${escapeHtml(a.field)} · ${escapeHtml(a.organizer)}</p>
            </div>
            <div class="flex shrink-0 items-center">
              <button type="button" data-detail-ach="${a.id}" aria-label="Lihat detail prestasi" class="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-500 transition hover:bg-slate-200">${icon('eye', 'h-4 w-4')}</button>
              ${
                a.custom
                  ? `<button type="button" data-delete-ach="${a.id}" aria-label="Hapus prestasi" class="ml-1 grid h-10 w-10 place-items-center rounded-xl bg-rose-50 text-rose-500 transition hover:bg-rose-100">${icon('close', 'h-4 w-4')}</button>`
                  : ''
              }
            </div>
          </div>
          <a href="#/mahasiswa/${a.nim}" data-nav class="mt-3 flex items-center gap-2.5 rounded-xl bg-white p-2.5">
            ${avatar({ name: a.studentName }, 'sm')}
            <div class="min-w-0">
              <p class="truncate text-sm font-medium text-slate-700">${escapeHtml(a.studentName)}</p>
              <p class="text-[11px] text-slate-400">${a.nim}</p>
            </div>
          </a>
          <div class="mt-3 flex flex-wrap items-center gap-1.5">
            ${categoryBadge(a.category)}
            ${levelBadge(a.level)}
            <span class="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">${escapeHtml(a.rank)}</span>
            <span class="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">${a.year}</span>
          </div>
        </div>`,
      )
      .join('');

    resultsEl.innerHTML = `<div class="card @container overflow-hidden animate-fade">
      <div class="grid gap-3 p-3 @xl:grid-cols-2 @3xl:hidden">${cards}</div>
      <div class="hidden @3xl:block">
        <table class="w-full border-collapse text-sm">
          <thead>
            <tr class="border-b border-slate-100 bg-slate-50/80 text-left text-[11px] uppercase tracking-wider text-slate-500">
              <th class="px-5 py-3 font-semibold">Prestasi</th>
              <th class="px-5 py-3 font-semibold">Mahasiswa</th>
              <th class="hidden px-4 py-3 font-semibold @5xl:table-cell">Kategori</th>
              <th class="px-4 py-3 font-semibold">Tingkat</th>
              <th class="hidden px-4 py-3 font-semibold @5xl:table-cell">Peringkat</th>
              <th class="px-4 py-3 text-center font-semibold">Tahun</th>
              <th class="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            ${list
              .map(
                (a) => `<tr class="transition hover:bg-slate-50/70">
                  <td class="px-5 py-3">
                    <div class="flex items-center gap-2.5">
                      ${rankMedal(a.rank)}
                      <div class="min-w-0">
                        <p class="font-semibold text-slate-800">${escapeHtml(a.title)}</p>
                        <p class="text-[11px] text-slate-400">${escapeHtml(a.field)} · ${escapeHtml(a.organizer)}</p>
                        <div class="mt-1.5 flex flex-wrap gap-1.5 @5xl:hidden">
                          ${categoryBadge(a.category)}
                          <span class="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">${escapeHtml(a.rank)}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td class="px-5 py-3">
                    <a href="#/mahasiswa/${a.nim}" data-nav class="flex items-center gap-2.5">
                      ${avatar({ name: a.studentName }, 'sm')}
                      <div class="min-w-0">
                        <p class="text-sm font-medium text-slate-700 transition hover:text-indigo-600">${escapeHtml(
                          a.studentName,
                        )}</p>
                        <p class="text-[11px] text-slate-400">${a.nim}</p>
                      </div>
                    </a>
                  </td>
                  <td class="hidden px-4 py-3 @5xl:table-cell">${categoryBadge(a.category)}</td>
                  <td class="px-4 py-3">${levelBadge(a.level)}</td>
                  <td class="hidden px-4 py-3 @5xl:table-cell">
                    <span class="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">${escapeHtml(
                      a.rank,
                    )}</span>
                  </td>
                  <td class="px-4 py-3 text-center text-sm font-semibold text-slate-600">${a.year}</td>
                  <td class="px-4 py-3 text-right">
                    <div class="flex items-center justify-end gap-1">
                      <button type="button" data-detail-ach="${a.id}" class="rounded-lg p-1.5 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600" title="Lihat detail prestasi">${icon(
                        'eye',
                        'h-4 w-4',
                      )}</button>
                      ${
                        a.custom
                          ? `<button type="button" data-delete-ach="${a.id}" class="rounded-lg p-1.5 text-slate-300 transition hover:bg-rose-50 hover:text-rose-500" title="Hapus prestasi">${icon(
                              'close',
                              'h-4 w-4',
                            )}</button>`
                          : `<span class="text-emerald-400" title="Data terverifikasi">${icon('check', 'h-4 w-4')}</span>`
                      }
                    </div>
                  </td>
                </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </div>`;
  };

  [searchEl, catEl, levelEl, yearEl].forEach((el) =>
    el.addEventListener(el === searchEl ? 'input' : 'change', apply),
  );

  apply();
}

