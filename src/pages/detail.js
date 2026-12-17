import { getAllStudents, getStudentByNim, getRole, getCurrentStudent, ROLES } from '../store';
import {
  COLORS,
  avatar,
  categoryBadge,
  escapeHtml,
  levelBadge,
  progressBar,
  rankMedal,
  ringChart,
  scoreTone,
  sparkline,
  statusBadge,
} from '../ui';
import { icon } from '../icons';
import { ringColor, sectionTitle } from '../shared';
import { levelIndex } from '../scoring';
import { pageNotFound } from './notfound';

export function pageStudentDetail(nim) {
  const page = document.getElementById('page');
  const student = getStudentByNim(nim);
  if (!student) return pageNotFound();

  const m = student.metrics;
  const ips = student.academic.map((row) => row.ips);
  const bestIps = Math.max(...ips);
  const achievements = student.achievements;
  const totalStudents = getAllStudents().length;
  const role = getRole();
  const currentStudent = getCurrentStudent();
  const canSubmit = role === ROLES.MAHASISWA && currentStudent?.id === student.id;

  page.innerHTML = `
  <div class="space-y-4">
    <a href="#/mahasiswa" data-nav class="no-print inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-indigo-600">
      ${icon('arrowLeft', 'h-4 w-4')} Kembali ke daftar mahasiswa
    </a>

    <section class="@container overflow-hidden rounded-2xl bg-white">
      <div class="h-24 bg-sky-500"></div>
      <div class="px-5 pb-6 @xl:px-6">
        <div class="-mt-12 flex flex-col gap-4 @xl:flex-row @xl:items-start @xl:justify-between">
          <div class="flex items-start gap-4">
            <div class="rounded-full  ">${avatar(student, 'xl')}</div>
            <div class="mt-14 min-w-0">
              <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <h1 class="font-display text-2xl font-extrabold text-slate-900">${escapeHtml(student.name)}</h1>
                ${statusBadge(student.status)}
              </div>
              <p class="mt-1 text-sm text-slate-500">${student.nim} · ${student.prodi} · Angkatan ${student.angkatan}</p>
            </div>
          </div>
          <div class="flex flex-wrap gap-2 no-print @xl:mt-14">
            <button type="button" data-action="print" class="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-3.5 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-200">
              ${icon('download', 'h-4 w-4')} Cetak Profil
            </button>
            ${
              canSubmit
                ? `<button type="button" data-action="add-achievement" data-student="${student.id}" class="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700">
              ${icon('plus', 'h-4 w-4')} Ajukan Prestasi
            </button>`
                : ''
            }
          </div>
        </div>

        <div class="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-500">
          <span class="inline-flex min-w-0 max-w-full items-center gap-1.5 break-all">${icon('mail', 'h-4 w-4 shrink-0 text-slate-400')}${escapeHtml(
            student.email,
          )}</span>
          <span class="inline-flex items-center gap-1.5">${icon('phone', 'h-4 w-4 text-slate-400')}${escapeHtml(
            student.phone,
          )}</span>
          <span class="inline-flex items-center gap-1.5">${icon('pin', 'h-4 w-4 text-slate-400')}${escapeHtml(
            student.city,
          )}</span>
        </div>

        <div class="mt-5 grid gap-x-4 gap-y-5   pt-5 @xl:grid-cols-2 @6xl:grid-cols-4">
          <div class="flex items-center gap-3">
            ${ringChart(m.overallScore, ringColor(m.overallScore), 84, 8)}
            <div>
              <p class="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Skor Kinerja</p>
              <p class="font-display text-lg font-extrabold text-slate-900">Peringkat #${student.rank ?? '-'}</p>
              <p class="text-[11px] text-slate-400">dari ${totalStudents} mahasiswa</p>
            </div>
          </div>
          <div class="flex items-center gap-3">
            ${ringChart(m.academicScore, COLORS.indigo, 84, 8)}
            <div>
              <p class="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Akademik</p>
              <p class="font-display text-lg font-extrabold text-slate-900">IPK ${student.ipk.toFixed(2)}</p>
              <p class="text-[11px] text-slate-400">${student.sks} SKS ditempuh</p>
            </div>
          </div>
          <div class="flex items-center gap-3">
            ${ringChart(m.nonAcademicScore, COLORS.rose, 84, 8)}
            <div>
              <p class="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Non-Akademik</p>
              <p class="font-display text-lg font-extrabold text-slate-900">${m.nonAcademicScore} poin</p>
              <p class="text-[11px] text-slate-400">${m.nonAcademicCount} prestasi</p>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <span class="grid h-[84px] w-[84px] place-items-center rounded-full bg-sky-50 text-sky-600">${icon(m.isOutstanding ? 'trophy' : 'cert', 'h-9 w-9')}</span>
            <div>
              <p class="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Total Prestasi</p>
              <p class="font-display text-lg font-extrabold text-slate-900">${m.totalAchievements}</p>
              <p class="text-[11px] text-slate-400">${m.nationalPlus} tingkat nasional+</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <div class="grid gap-4 @3xl:grid-cols-3">
      <div class="space-y-4 @3xl:col-span-2">
        <section class="card @container p-5">
          ${sectionTitle('Perjalanan Akademik', 'Tren Indeks Prestasi Semester (IPS)')}
          <div class="mt-3 grid gap-3 @2xl:grid-cols-[1.4fr_1fr]">
            <div class="rounded-xl bg-slate-50/60 p-4">
              <div class="flex items-center justify-between text-[11px] text-slate-400">
                <span>IPS tiap semester</span>
                <span class="font-semibold text-sky-700">Tertinggi ${bestIps.toFixed(2)}</span>
              </div>
              <div class="mt-3 h-44">${sparkline(ips, 560, 170, COLORS.indigo)}</div>
              <div class="mt-1 flex justify-between pl-6 pr-1 text-[10px] text-slate-400 @md:pl-8 @md:pr-2">
                ${student.academic
                  .map((r, i) => {
                    const show = student.academic.length <= 8 || i === 0 || i === student.academic.length - 1 || (r.semester % 2 === 0);
                    return `<span class="${show ? '' : 'opacity-0'}"><span class="@md:hidden">${r.semester}</span><span class="hidden @md:inline">Sem ${r.semester}</span></span>`;
                  })
                  .join('')}
              </div>
            </div>
            <div class="grid grid-cols-2 gap-2 @lg:grid-cols-4 @2xl:grid-cols-2">
              <div class="rounded-xl p-3 bg-slate-50">
                <p class="text-[11px] text-slate-400">IPK</p>
                <p class="font-display text-xl font-extrabold text-slate-900">${student.ipk.toFixed(2)}</p>
              </div>
              <div class="rounded-xl p-3 bg-slate-50">
                <p class="text-[11px] text-slate-400">Total SKS</p>
                <p class="font-display text-xl font-extrabold text-slate-900">${student.sks}</p>
              </div>
              <div class="rounded-xl p-3 bg-slate-50">
                <p class="text-[11px] text-slate-400">Semester</p>
                <p class="font-display text-xl font-extrabold text-slate-900">${student.semester}</p>
              </div>
              <div class="rounded-xl p-3 bg-slate-50">
                <p class="text-[11px] text-slate-400">Prestasi Akademik</p>
                <p class="font-display text-xl font-extrabold text-slate-900">${m.academicCount}</p>
              </div>
            </div>
          </div>
          <div class="mt-4 overflow-hidden rounded-xl bg-slate-50">
            <table class="w-full table-auto text-sm">
              <thead>
                <tr class="bg-slate-50 text-left text-[11px] uppercase tracking-wider text-slate-500">
                  <th class="px-3 py-2 font-semibold">Semester</th>
                  <th class="px-3 py-2 text-center font-semibold">SKS</th>
                  <th class="px-3 py-2 text-center font-semibold">IPS</th>
                </tr>
              </thead>
              <tbody class=" ">
                ${student.academic
                  .map(
                    (r) => `<tr>
                      <td class="px-3 py-2 text-slate-600">Semester ${r.semester}</td>
                      <td class="px-3 py-2 text-center text-slate-500">${r.sks}</td>
                      <td class="px-3 py-2 text-center font-semibold ${ r.ips >= 3.5 ? 'text-emerald-600' : 'text-slate-700' }">${r.ips.toFixed(2)}</td>
                    </tr>`,
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </section>

        <section class="card p-5">
          ${sectionTitle(
            'Prestasi Mahasiswa',
            `${m.totalAchievements} capaian tercatat · ${m.academicCount} akademik · ${m.nonAcademicCount} non-akademik`,
          )}
          <div class="mt-3 flex flex-wrap gap-2 no-print" id="achFilter">
            <button type="button" data-cat="all" class="ach-tab rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white">Semua (${m.totalAchievements})</button>
            <button type="button" data-cat="Akademik" class="ach-tab rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200">Akademik (${m.academicCount})</button>
            <button type="button" data-cat="Non-Akademik" class="ach-tab rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200">Non-Akademik (${m.nonAcademicCount})</button>
          </div>
          <div id="studentAchievements" class="mt-3 space-y-2.5"></div>
        </section>
      </div>

      <div class="space-y-4">
        <section class="card p-5">
          ${sectionTitle('Rincian Skor Kinerja', 'Bobot: 60% akademik · 40% non-akademik')}
          <div class="mt-3 space-y-3">
            <div>
              <div class="flex items-center justify-between text-xs font-semibold text-slate-600">
                <span>Skor Akademik</span><span class="text-indigo-600">${m.academicScore}/100</span>
              </div>
              <div class="mt-1.5">${progressBar(m.academicScore, 'bg-chart-sky')}</div>
              <p class="mt-1 text-[11px] text-slate-400">85% dari IPK (${student.ipk.toFixed(
                2,
              )}) + bonus capaian akademik.</p>
            </div>
            <div>
              <div class="flex items-center justify-between text-xs font-semibold text-slate-600">
                <span>Skor Non-Akademik</span><span class="text-rose-500">${m.nonAcademicScore}/100</span>
              </div>
              <div class="mt-1.5">${progressBar(m.nonAcademicScore, 'bg-chart-orange')}</div>
              <p class="mt-1 text-[11px] text-slate-400">Akumulasi poin prestasi non-akademik berbobot tingkat.</p>
            </div>
            <div class="rounded-xl bg-slate-50 p-3">
              <div class="flex items-center justify-between">
                <span class="text-xs font-semibold text-slate-600">Skor Kinerja Total</span>
                <span class="font-display text-xl font-extrabold ${ scoreTone(m.overallScore).text }">${m.overallScore}</span>
              </div>
            </div>
          </div>
        </section>

        <section class="card p-5">
          ${sectionTitle('Organisasi & Kepemimpinan')}
          <div class="mt-3 space-y-3">
            ${
              student.organizations.length
                ? student.organizations
                    .map(
                      (o) => `<div class="flex gap-3">
                        <span class="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-indigo-50 text-indigo-500">${icon(
                          'building',
                          'h-4 w-4',
                        )}</span>
                        <div class="min-w-0">
                          <p class="text-sm font-semibold text-slate-800">${escapeHtml(o.role)}</p>
                          <p class="text-[11px] text-slate-500">${escapeHtml(o.name)}</p>
                          <p class="text-[11px] text-slate-400">${escapeHtml(o.period)}</p>
                        </div>
                      </div>`,
                    )
                    .join('')
                : `<p class="text-xs text-slate-400">Belum ada data organisasi.</p>`
            }
          </div>
        </section>

        <section class="card p-5">
          ${sectionTitle('Keahlian')}
          <div class="mt-3 flex flex-wrap gap-2">
            ${student.skills
              .map(
                (skill) =>
                  `<span class="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">${escapeHtml(
                    skill,
                  )}</span>`,
              )
              .join('')}
          </div>
        </section>
      </div>
    </div>
  </div>`;

  const listEl = document.getElementById('studentAchievements');
  const tabs = document.querySelectorAll('.ach-tab');

  const renderList = (cat) => {
    const filtered = cat === 'all' ? achievements : achievements.filter((a) => a.category === cat);
    if (!filtered.length) {
      listEl.innerHTML = `<div class="rounded-xl  px-4 py-8 text-center text-xs text-slate-400 bg-slate-50">Belum ada prestasi pada kategori ini.</div>`;
      return;
    }
    listEl.innerHTML = filtered
      .slice()
      .sort((a, b) => b.year - a.year || levelIndex(a.level) - levelIndex(b.level))
      .map(
        (a) => `            <div class="flex gap-3 rounded-xl p-3 transition  hover:bg-indigo-50/30">
          <span class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-slate-50">${rankMedal(
            a.rank,
          )}</span>
          <div class="min-w-0 flex-1">
            <div class="flex items-start justify-between gap-2">
              <button type="button" data-detail-ach="${a.id}" class="min-w-0 text-left text-sm font-semibold text-slate-800 transition hover:text-indigo-600">${escapeHtml(
                a.title,
              )}</button>
              <div class="flex shrink-0 items-center gap-0.5 no-print">
                <button type="button" data-detail-ach="${a.id}" title="Lihat detail prestasi" class="rounded-md p-1 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600">${icon(
                  'eye',
                  'h-3.5 w-3.5',
                )}</button>
                ${
                  a.custom && role === ROLES.STAFF_TU
                    ? `<button type="button" data-delete-ach="${a.id}" title="Hapus" class="rounded-md p-1 text-slate-300 transition hover:bg-rose-50 hover:text-rose-500">${icon(
                        'close',
                        'h-3.5 w-3.5',
                      )}</button>`
                    : ''
                }
              </div>
            </div>
            <p class="mt-0.5 text-[11px] text-slate-500">${escapeHtml(a.field)} · ${escapeHtml(a.organizer)}</p>
            <div class="mt-2 flex flex-wrap items-center gap-1.5">
              ${categoryBadge(a.category)}
              ${levelBadge(a.level)}
              <span class="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-500">${escapeHtml(
                a.rank,
              )}</span>
              <span class="text-[11px] text-slate-400">${a.year}</span>
            </div>
          </div>
        </div>`,
      )
      .join('');
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => {
        t.classList.remove('bg-slate-900', 'text-white');
        t.classList.add('bg-slate-100', 'text-slate-600');
      });
      tab.classList.remove('bg-slate-100', 'text-slate-600');
      tab.classList.add('bg-slate-900', 'text-white');
      renderList(tab.dataset.cat);
    });
  });

  renderList('all');
}

