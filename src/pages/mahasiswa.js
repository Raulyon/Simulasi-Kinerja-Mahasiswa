import { getAllStudents } from '../store';
import { avatar, escapeHtml, progressBar, scoreTone } from '../ui';
import { icon } from '../icons';
import { emptyState, hasLevel } from '../shared';

export function pageMahasiswa(params) {
  const page = document.getElementById('page');
  const allStudents = getAllStudents();
  const angkatanOptions = [...new Set(allStudents.map((s) => s.angkatan))].sort();

  page.innerHTML = `
  <div class="space-y-3.5">
    <div class="card p-4 @xl:p-5">
      <div class="flex flex-col gap-2.5 @6xl:flex-row @6xl:items-center">
        <div class="relative min-w-0 flex-1 @6xl:min-w-[16rem]">
          <span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">${icon(
            'search',
            'h-4 w-4',
          )}</span>
          <input id="studentSearch" type="search" autocomplete="off" placeholder="Cari nama, NIM, keahlian, atau judul prestasi."
            class="h-11 w-full rounded-xl bg-slate-50 pl-10 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-slate-100 focus:ring-2 focus:ring-indigo-100" />
        </div>
        <div class="grid grid-cols-2 gap-2 @2xl:flex @2xl:flex-wrap @2xl:items-center">
          <select id="filterAngkatan" class="h-11 rounded-xl bg-slate-100 px-3 text-sm font-medium text-slate-600 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100">
            <option value="">Semua Angkatan</option>
            ${angkatanOptions.map((y) => `<option value="${y}">Angkatan ${y}</option>`).join('')}
          </select>
          <select id="filterStatus" class="h-11 rounded-xl bg-slate-100 px-3 text-sm font-medium text-slate-600 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100">
            <option value="">Semua Status</option>
            <option value="Aktif">Aktif</option>
            <option value="Cuti">Cuti</option>
            <option value="Lulus">Lulus</option>
          </select>
          <select id="filterTingkat" class="h-11 rounded-xl bg-slate-100 px-3 text-sm font-medium text-slate-600 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100">
            <option value="">Semua Tingkat</option>
            <option value="Nasional">Nasional+</option>
            <option value="Internasional">Internasional</option>
          </select>
          <select id="sortBy" class="h-11 rounded-xl bg-slate-100 px-3 text-sm font-medium text-slate-600 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100">
            <option value="overall">Urut: Skor Kinerja</option>
            <option value="ipk">Urut: IPK</option>
            <option value="prestasi">Urut: Jumlah Prestasi</option>
            <option value="nama">Urut: Nama (A-Z)</option>
          </select>
          <button type="button" data-action="add-student" class="col-span-2 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-3.5 text-sm font-semibold text-white transition hover:bg-indigo-700">
            ${icon('plus', 'h-4 w-4')} Tambah Mahasiswa
          </button>
        </div>
      </div>
      <div class="mt-2.5 flex items-center justify-between">
        <p id="studentCount" class="text-xs font-medium text-slate-500"></p>
        <button id="resetFilters" type="button" class="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-indigo-600">
          ${icon('refresh', 'h-3.5 w-3.5')} Reset filter
        </button>
      </div>
    </div>

    <div id="studentResults"></div>
  </div>`;

  const state = {
    q: params.get('q') ?? '',
    angkatan: '',
    status: '',
    tingkat: '',
    sort: 'overall',
  };

  const searchEl = document.getElementById('studentSearch');
  const angkatanEl = document.getElementById('filterAngkatan');
  const statusEl = document.getElementById('filterStatus');
  const tingkatEl = document.getElementById('filterTingkat');
  const sortEl = document.getElementById('sortBy');
  const countEl = document.getElementById('studentCount');
  const resultsEl = document.getElementById('studentResults');

  searchEl.value = state.q;

  const apply = () => {
    state.q = searchEl.value;
    state.angkatan = angkatanEl.value;
    state.status = statusEl.value;
    state.tingkat = tingkatEl.value;
    state.sort = sortEl.value;

    const q = state.q.trim().toLowerCase();
    let list = allStudents.filter((s) => {
      if (state.angkatan && String(s.angkatan) !== state.angkatan) return false;
      if (state.status && s.status !== state.status) return false;
      if (state.tingkat && !hasLevel(s, state.tingkat)) return false;
      if (q) {
        const haystack = [
          s.name,
          s.nim,
          s.city,
          ...s.skills,
          ...s.achievements.map((a) => `${a.title} ${a.field} ${a.organizer}`),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    list = list.sort((a, b) => {
      if (state.sort === 'ipk') return b.ipk - a.ipk;
      if (state.sort === 'prestasi') return b.metrics.totalAchievements - a.metrics.totalAchievements;
      if (state.sort === 'nama') return a.name.localeCompare(b.name);
      return b.metrics.overallScore - a.metrics.overallScore;
    });

    countEl.textContent = `Menampilkan ${list.length} dari ${allStudents.length} mahasiswa`;

    if (!list.length) {
      resultsEl.innerHTML = emptyState(
        'Mahasiswa tidak ditemukan',
        'Coba ubah kata kunci atau longgarkan filter yang dipilih.',
      );
      return;
    }

    // Tampilan kartu untuk layar kecil (tanpa geser kiri-kanan)
    const cards = list
      .map((s) => {
        const tone = scoreTone(s.metrics.overallScore);
        return `<div class="cursor-pointer rounded-xl bg-slate-50 p-4 transition hover:bg-sky-50 active:bg-sky-50" data-href="/mahasiswa/${s.nim}">
          <div class="flex items-center gap-3">
            ${avatar(s, 'sm')}
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-semibold text-slate-800">${escapeHtml(s.name)}</p>
              <p class="text-[11px] text-slate-400">${s.nim} · Angkatan ${s.angkatan} · Sem ${s.semester}</p>
            </div>
            <div class="shrink-0 text-right">
              <p class="font-display text-xl font-extrabold leading-none ${tone.text}">${s.metrics.overallScore}</p>
              <p class="mt-1 text-[10px] uppercase tracking-wider text-slate-400">Skor</p>
            </div>
          </div>
          <div class="mt-3">${progressBar(s.metrics.overallScore, tone.bg, 'h-1.5')}</div>
          <div class="mt-3 grid grid-cols-4 gap-2 text-center">
            <div class="rounded-lg bg-white px-1 py-2"><p class="text-sm font-bold text-slate-800">${s.ipk.toFixed(2)}</p><p class="text-[10px] text-slate-400">IPK</p></div>
            <div class="rounded-lg bg-white px-1 py-2"><p class="text-sm font-bold text-slate-800">${s.metrics.academicScore}</p><p class="text-[10px] text-slate-400">Akademik</p></div>
            <div class="rounded-lg bg-white px-1 py-2"><p class="text-sm font-bold text-slate-800">${s.metrics.nonAcademicScore}</p><p class="text-[10px] text-slate-400">Non-Akad.</p></div>
            <div class="rounded-lg bg-white px-1 py-2"><p class="text-sm font-bold text-slate-800">${s.metrics.totalAchievements}</p><p class="text-[10px] text-slate-400">Prestasi</p></div>
          </div>
        </div>`;
      })
      .join('');

    resultsEl.innerHTML = `<div class="card @container overflow-hidden animate-fade">
      <div class="grid gap-3 p-3 @xl:grid-cols-2 @3xl:hidden">${cards}</div>
      <div class="hidden @3xl:block">
        <table class="w-full border-collapse text-sm">
          <thead>
            <tr class="border-b border-slate-100 bg-slate-50/80 text-left text-[11px] uppercase tracking-wider text-slate-500">
              <th class="px-5 py-3 font-semibold">Mahasiswa</th>
              <th class="px-5 py-3 font-semibold">Angkatan</th>
              <th class="px-5 py-3 text-center font-semibold">IPK</th>
              <th class="hidden px-4 py-3 font-semibold @5xl:table-cell">Akademik</th>
              <th class="hidden px-4 py-3 font-semibold @5xl:table-cell">Non-Akademik</th>
              <th class="px-4 py-3 font-semibold">Skor Kinerja</th>
              <th class="px-5 py-3 text-center font-semibold">Prestasi</th>
              <th class="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            ${list
              .map((s) => {
                const tone = scoreTone(s.metrics.overallScore);
                return `<tr class="group cursor-pointer transition hover:bg-indigo-50/40" data-href="/mahasiswa/${s.nim}">
                  <td class="px-5 py-3">
                    <div class="flex items-center gap-3">
                      ${avatar(s, 'sm')}
                      <div class="min-w-0">
                        <p class="font-semibold text-slate-800">${escapeHtml(s.name)}</p>
                        <p class="text-[11px] text-slate-400">${s.nim}</p>
                      </div>
                    </div>
                  </td>
                  <td class="px-5 py-3">
                    <p class="text-sm text-slate-600">${s.angkatan}</p>
                    <p class="text-[11px] text-slate-400">Sem ${s.semester}</p>
                  </td>
                  <td class="px-5 py-3 text-center">
                    <span class="font-display text-base font-bold text-slate-800">${s.ipk.toFixed(2)}</span>
                  </td>
                  <td class="hidden px-4 py-3 @5xl:table-cell">
                    <div class="flex items-center gap-2">
                      <span class="w-7 text-xs font-bold text-indigo-600">${s.metrics.academicScore}</span>
                      <div class="w-16">${progressBar(s.metrics.academicScore, 'bg-indigo-400', 'h-1.5')}</div>
                    </div>
                  </td>
                  <td class="hidden px-4 py-3 @5xl:table-cell">
                    <div class="flex items-center gap-2">
                      <span class="w-7 text-xs font-bold text-rose-500">${s.metrics.nonAcademicScore}</span>
                      <div class="w-16">${progressBar(s.metrics.nonAcademicScore, 'bg-rose-400', 'h-1.5')}</div>
                    </div>
                  </td>
                  <td class="px-4 py-3">
                    <div class="flex items-center gap-2">
                      <span class="w-8 font-display text-base font-extrabold ${tone.text}">${s.metrics.overallScore}</span>
                      <div class="w-20">${progressBar(s.metrics.overallScore, tone.bg, 'h-1.5')}</div>
                    </div>
                  </td>
                  <td class="px-5 py-3 text-center">
                    <span class="inline-flex min-w-7 items-center justify-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">${s.metrics.totalAchievements}</span>
                  </td>
                  <td class="px-5 py-3 text-right">
                    <span class="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 opacity-0 transition group-hover:opacity-100">Detail ${icon(
                      'arrowRight',
                      'h-3.5 w-3.5',
                    )}</span>
                  </td>
                </tr>`;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    </div>`;

    resultsEl.querySelectorAll('[data-href]').forEach((tr) => {
      tr.addEventListener('click', () => {
        location.hash = `#${tr.dataset.href}`;
      });
    });
  };

  [searchEl, angkatanEl, statusEl, tingkatEl, sortEl].forEach((el) =>
    el.addEventListener(el === searchEl ? 'input' : 'change', apply),
  );

  document.getElementById('resetFilters').addEventListener('click', () => {
    searchEl.value = '';
    angkatanEl.value = '';
    statusEl.value = '';
    tingkatEl.value = '';
    sortEl.value = 'overall';
    apply();
  });

  apply();
}

