import { getAllStudents, getProgramStats } from '../store';
import { avatar, donutChart, escapeHtml, progressBar } from '../ui';
import { icon } from '../icons';
import { LEVEL_COLOR, sectionTitle } from '../shared';

export function pageStatistik() {
  const page = document.getElementById('page');
  const stats = getProgramStats();
  const students = [...getAllStudents()].sort((a, b) => b.metrics.overallScore - a.metrics.overallScore);

  const maxYear = Math.max(1, ...stats.byYear.map((y) => y.count));
  const maxField = Math.max(1, ...stats.byField.map((f) => f.count));
  const maxAngkatan = Math.max(1, ...stats.byAngkatan.map((a) => a.count));
  const akademik = stats.byCategory.find((c) => c.category === 'Akademik')?.count ?? 0;
  const nonAkademik = stats.byCategory.find((c) => c.category === 'Non-Akademik')?.count ?? 0;
  const totalCat = akademik + nonAkademik || 1;

  page.innerHTML = `
  <div class="space-y-4 stagger">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <p class="text-sm text-slate-500">Rekap kinerja dan prestasi mahasiswa Program Studi Sistem Informasi.</p>
      <div class="flex flex-wrap gap-2 no-print">
        <button type="button" data-action="export-students" class="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-3.5 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-200">
          ${icon('download', 'h-4 w-4')} Data Mahasiswa
        </button>
        <button type="button" data-action="export-achievements" class="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700">
          ${icon('download', 'h-4 w-4')} Data Prestasi
        </button>
      </div>
    </div>

    <section class="grid grid-cols-2 gap-3 @xl:gap-3.5 @3xl:grid-cols-4">
      ${[
        { label: 'Total Prestasi', value: stats.totalAchievements, sub: `${stats.nationalPlus} nasional+` },
        { label: 'Mahasiswa Berprestasi', value: stats.outstanding, sub: `dari ${stats.totalStudents} mahasiswa` },
        { label: 'Rata-rata IPK', value: stats.avgIpk.toFixed(2), sub: 'skala 4.00' },
        { label: 'Bidang Prestasi', value: stats.byField.length, sub: 'bidang berbeda' },
      ]
        .map(
          (k) => `<div class="card p-4 @xl:p-5">
            <p class="font-display text-2xl font-extrabold text-slate-900 @xl:text-3xl">${k.value}</p>
            <p class="text-xs font-semibold text-slate-500">${k.label}</p>
            <p class="mt-0.5 text-[11px] text-slate-400">${k.sub}</p>
          </div>`,
        )
        .join('')}
    </section>

    <section class="grid gap-3.5 @3xl:grid-cols-3">
      <div class="card p-5">
        ${sectionTitle('Prestasi per Tingkat', 'Distribusi level kompetisi')}
        <div class="mt-3 flex flex-col items-center gap-4">
          ${donutChart(
            stats.byLevel.map((l) => ({ value: l.count, color: LEVEL_COLOR[l.level], label: l.level })),
            180,
            24,
          )}
          <div class="w-full space-y-2">
            ${stats.byLevel
              .map(
                (l) => `<div class="flex items-center justify-between text-xs">
                  <span class="flex items-center gap-2 font-medium text-slate-600"><span class="h-2.5 w-2.5 rounded-full" style="background:${
                    LEVEL_COLOR[l.level]
                  }"></span>${l.level}</span>
                  <span class="font-bold text-slate-800">${l.count}</span>
                </div>`,
              )
              .join('')}
          </div>
        </div>
      </div>

      <div class="card p-5">
        ${sectionTitle('Prestasi per Kategori')}
        <div class="mt-5 space-y-5">
          <div>
            <div class="flex items-center justify-between text-sm font-semibold">
              <span class="inline-flex items-center gap-2 text-slate-700"><span class="h-2.5 w-2.5 rounded-full bg-indigo-500"></span>Akademik</span>
              <span class="text-slate-800">${akademik}</span>
            </div>
            <div class="mt-1.5">${progressBar((akademik / totalCat) * 100, 'bg-indigo-500', 'h-3')}</div>
            <p class="mt-1 text-[11px] text-slate-400">${Math.round((akademik / totalCat) * 100)}% dari total prestasi</p>
          </div>
          <div>
            <div class="flex items-center justify-between text-sm font-semibold">
              <span class="inline-flex items-center gap-2 text-slate-700"><span class="h-2.5 w-2.5 rounded-full bg-[#1e3a8a]"></span>Non-Akademik</span>
              <span class="text-slate-800">${nonAkademik}</span>
            </div>
            <div class="mt-1.5">${progressBar((nonAkademik / totalCat) * 100, 'bg-rose-500', 'h-3')}</div>
            <p class="mt-1 text-[11px] text-slate-400">${Math.round((nonAkademik / totalCat) * 100)}% dari total prestasi</p>
          </div>
          <div class="rounded-xl bg-slate-50 p-3 text-center">
            <p class="text-[11px] text-slate-400">Total prestasi tercatat</p>
            <p class="font-display text-2xl font-extrabold text-slate-900">${totalCat}</p>
          </div>
        </div>
      </div>

      <div class="card p-5">
        ${sectionTitle('Tren Prestasi per Tahun')}
        <div class="mt-4 flex items-end gap-2">
          ${stats.byYear
              .map(
                (y) => `<div class="flex flex-1 flex-col items-center gap-2">
                <p class="text-xs font-bold text-slate-700">${y.count}</p>
                <div class="flex w-full items-end justify-center" style="height:160px">
                  <div class="w-full max-w-[30px] rounded-t-lg bg-sky-500 transition-all duration-200" data-tip="Tahun ${y.year}: ${y.count} prestasi" style="height:${Math.max(
                    6,
                    (y.count / maxYear) * 100,
                  )}%"></div>
                </div>
                <p class="text-[11px] text-slate-400">${y.year}</p>
              </div>`,
              )
            .join('')}
        </div>
      </div>
    </section>

    <section class="grid gap-3.5 @3xl:grid-cols-2">
      <div class="card p-5">
        ${sectionTitle('Prestasi per Angkatan', 'Jumlah prestasi & rata-rata IPK')}
        <div class="mt-4 space-y-4">
          ${stats.byAngkatan
            .map(
              (a) => `<div>
                <div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 text-xs">
                  <span class="font-semibold text-slate-700">Angkatan ${a.angkatan} <span class="font-normal text-slate-400">· ${a.students} mhs</span></span>
                  <span class="font-bold text-slate-800">${a.count} prestasi · IPK ${a.ipk.toFixed(2)}</span>
                </div>
                <div class="mt-1.5">${progressBar(
                  (a.count / maxAngkatan) * 100,
                  'bg-sky-500',
                  'h-2.5',
                )}</div>
              </div>`,
            )
            .join('')}
        </div>
      </div>

      <div class="card p-5">
        ${sectionTitle('Bidang Prestasi Terpopuler')}
        <div class="mt-4 space-y-3">
          ${stats.byField
            .slice(0, 8)
              .map(
                (f) => `<div class="flex items-center gap-3" data-tip="${escapeHtml(f.field)}: ${f.count} prestasi">
                <span class="w-24 shrink-0 truncate text-xs font-medium text-slate-500">${escapeHtml(f.field)}</span>
                <div class="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div class="h-2.5 rounded-full bg-sky-500" style="width:${Math.max(
                    6,
                    (f.count / maxField) * 100,
                  )}%"></div>
                </div>
                <span class="w-6 text-right text-xs font-bold text-slate-700">${f.count}</span>
              </div>`,
              )
            .join('')}
        </div>
      </div>
    </section>

    <section class="card @container overflow-hidden">
      <div class="p-5 pb-3">${sectionTitle('Peringkat Kinerja Mahasiswa', '10 mahasiswa dengan skor kinerja tertinggi')}</div>
      <div class="grid gap-3 border-t border-slate-100 p-3 @xl:grid-cols-2 @2xl:hidden">
        ${students
          .slice(0, 10)
          .map(
            (s, i) => `<div class="cursor-pointer rounded-xl bg-slate-50 p-4 transition hover:bg-sky-50 active:bg-sky-50" data-href="#/mahasiswa/${s.nim}">
              <div class="flex items-center gap-3">
                <span class="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-xs font-extrabold ${i === 0 ? 'bg-amber-100 text-amber-700' : i === 1 ? 'bg-slate-200 text-slate-600' : i === 2 ? 'bg-orange-100 text-orange-700' : 'bg-slate-100 text-slate-500'}">${i + 1}</span>
                ${avatar(s, 'sm')}
                <div class="min-w-0 flex-1">
                  <p class="truncate text-sm font-semibold text-slate-800">${escapeHtml(s.name)}</p>
                  <p class="text-[11px] text-slate-400">${s.nim} · ${s.angkatan}</p>
                </div>
                <div class="shrink-0 text-right">
                  <p class="font-display text-xl font-extrabold leading-none text-slate-900">${s.metrics.overallScore}</p>
                  <p class="mt-1 text-[10px] uppercase tracking-wider text-slate-400">Skor</p>
                </div>
              </div>
              <div class="mt-3 grid grid-cols-4 gap-2 text-center">
                <div class="rounded-lg bg-white px-1 py-2"><p class="text-sm font-bold text-slate-800">${s.ipk.toFixed(2)}</p><p class="text-[10px] text-slate-400">IPK</p></div>
                <div class="rounded-lg bg-white px-1 py-2"><p class="text-sm font-bold text-slate-800">${s.metrics.academicScore}</p><p class="text-[10px] text-slate-400">Akademik</p></div>
                <div class="rounded-lg bg-white px-1 py-2"><p class="text-sm font-bold text-slate-800">${s.metrics.nonAcademicScore}</p><p class="text-[10px] text-slate-400">Non-Akad.</p></div>
                <div class="rounded-lg bg-white px-1 py-2"><p class="text-sm font-bold text-slate-800">${s.metrics.totalAchievements}</p><p class="text-[10px] text-slate-400">Prestasi</p></div>
              </div>
            </div>`,
          )
          .join('')}
      </div>
      <div class="hidden @2xl:block">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-y border-slate-100 bg-slate-50/80 text-left text-[11px] uppercase tracking-wider text-slate-500">
              <th class="px-5 py-2.5 font-semibold">#</th>
              <th class="px-5 py-2.5 font-semibold">Mahasiswa</th>
              <th class="px-4 py-2.5 text-center font-semibold">IPK</th>
              <th class="hidden px-4 py-2.5 text-center font-semibold @4xl:table-cell">Akademik</th>
              <th class="hidden px-4 py-2.5 text-center font-semibold @4xl:table-cell">Non-Akademik</th>
              <th class="px-4 py-2.5 text-center font-semibold">Skor Kinerja</th>
              <th class="px-5 py-2.5 text-center font-semibold">Prestasi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            ${students
              .slice(0, 10)
              .map(
                (s, i) => `<tr class="cursor-pointer transition hover:bg-slate-50" data-href="#/mahasiswa/${s.nim}">
                  <td class="px-5 py-2.5">
                    <span class="grid h-7 w-7 place-items-center rounded-lg ${ i === 0 ? 'bg-amber-100 text-amber-700' : i === 1 ? 'bg-slate-200 text-slate-600' : i === 2 ? 'bg-orange-100 text-orange-700' : 'bg-slate-100 text-slate-500' } text-xs font-extrabold">${i + 1}</span>
                  </td>
                  <td class="px-5 py-2.5">
                    <div class="flex items-center gap-2.5">
                      ${avatar(s, 'sm')}
                      <div class="min-w-0">
                        <p class="font-semibold text-slate-800">${escapeHtml(s.name)}</p>
                        <p class="text-[11px] text-slate-400">${s.nim} · ${s.angkatan}</p>
                      </div>
                    </div>
                  </td>
                  <td class="px-4 py-2.5 text-center font-semibold text-slate-700">${s.ipk.toFixed(2)}</td>
                  <td class="hidden px-4 py-2.5 text-center text-indigo-600 @4xl:table-cell">${s.metrics.academicScore}</td>
                  <td class="hidden px-4 py-2.5 text-center text-rose-500 @4xl:table-cell">${s.metrics.nonAcademicScore}</td>
                  <td class="px-4 py-2.5 text-center">
                    <span class="font-display font-extrabold text-slate-900">${s.metrics.overallScore}</span>
                  </td>
                  <td class="px-5 py-2.5 text-center">
                    <span class="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-600">${s.metrics.totalAchievements}</span>
                  </td>
                </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </section>
  </div>`;

  page.querySelectorAll('[data-href]').forEach((tr) => {
    tr.addEventListener('click', () => {
      location.hash = tr.dataset.href;
    });
  });
}


