import { getAchievementsDetailed, getStudentByNim } from '../store';
import {
  avatar,
  categoryBadge,
  escapeHtml,
  levelBadge,
  publicationIndexBadge,
  statusBadge,
} from '../ui';
import { icon } from '../icons';
import { sectionTitle } from '../shared';
import { pageNotFound } from './notfound';

export function pagePrestasiDetail(id) {
  const page = document.getElementById('page');
  const achievement = getAchievementsDetailed().find((a) => a.id === id);
  if (!achievement) return pageNotFound();

  const a = achievement;
  const student = getStudentByNim(a.nim);
  const pub = a.publication;

  const pubRows = [];
  if (pub) {
    if (pub.journal) pubRows.push(['Jurnal / Penerbit', pub.journal]);
    if (pub.volume) pubRows.push(['Volume', pub.volume]);
    if (pub.pages) pubRows.push(['Halaman', pub.pages]);
    if (pub.doi) pubRows.push(['DOI', pub.doi]);
    if (pub.isbn) pubRows.push(['ISBN', pub.isbn]);
  }

  const metaRows = [
    ['Bidang', a.field],
    ['Kategori', a.category],
    ['Tingkat', a.level],
    ['Peringkat', a.rank],
    ['Tahun', String(a.year)],
    ['Penyelenggara', a.organizer],
  ];

  const medalTones = {
    'Juara 1': 'bg-[#1e3a8a] text-white',
    'Juara 2': 'bg-sky-200 text-sky-800',
    'Juara 3': 'bg-sky-100 text-sky-700',
  };
  const medalTone = medalTones[a.rank] ?? 'bg-slate-100 text-slate-500';
  const medalLabel =
    a.rank === 'Juara 1' ? '1' : a.rank === 'Juara 2' ? '2' : a.rank === 'Juara 3' ? '3' : '★';

  page.innerHTML = `
  <div class="space-y-4">
    <div class="no-print flex flex-wrap items-center justify-between gap-2">
      <a href="#/prestasi" data-nav class="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-indigo-600">
        ${icon('arrowLeft', 'h-4 w-4')} Kembali ke daftar prestasi
      </a>
      <div class="flex flex-wrap gap-2">
        <button type="button" data-action="print" class="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-3.5 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-200">
          ${icon('download', 'h-4 w-4')} Cetak
        </button>
        ${
          a.custom
            ? `<button type="button" data-delete-ach="${a.id}" class="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-3.5 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50">
                ${icon('close', 'h-4 w-4')} Hapus
              </button>`
            : ''
        }
      </div>
    </div>

    <section class="@container overflow-hidden rounded-2xl bg-white">
      <div class="h-24 bg-sky-500"></div>
      <div class="px-5 pb-6 @xl:px-6">
        <div class="-mt-12 flex flex-col gap-4 @xl:flex-row @xl:items-start @xl:justify-between">
          <div class="flex flex-col gap-4 @xl:flex-row @xl:items-start @xl:gap-5">
            <span class="grid h-24 w-24 shrink-0 place-items-center rounded-2xl font-display text-3xl font-extrabold ring-4 ring-white ${medalTone}">${medalLabel}</span>
            <div class="min-w-0 @xl:mt-14">
              <div class="flex flex-wrap items-center gap-1.5">
                ${categoryBadge(a.category)}
                ${levelBadge(a.level)}
                <span class="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">${escapeHtml(
                  a.rank,
                )}</span>
              </div>
              <h1 class="mt-2 font-display text-2xl font-extrabold leading-snug text-slate-900">${escapeHtml(
                a.title,
              )}</h1>
              <p class="mt-1 text-sm text-slate-500">${escapeHtml(a.field)} &middot; ${escapeHtml(
                a.organizer,
              )} &middot; ${a.year}</p>
            </div>
          </div>
        </div>

        <div class="mt-6 grid grid-cols-2 gap-3 border-t border-slate-100 pt-6 @3xl:grid-cols-4">
          <div class="rounded-xl p-3 bg-slate-50">
            <p class="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Tingkat</p>
            <p class="mt-0.5 font-display text-lg font-extrabold text-slate-900">${escapeHtml(a.level)}</p>
          </div>
          <div class="rounded-xl p-3 bg-slate-50">
            <p class="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Peringkat</p>
            <p class="mt-0.5 font-display text-lg font-extrabold text-slate-900">${escapeHtml(a.rank)}</p>
          </div>
          <div class="rounded-xl p-3 bg-slate-50">
            <p class="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Tahun</p>
            <p class="mt-0.5 font-display text-lg font-extrabold text-slate-900">${a.year}</p>
          </div>
          <div class="rounded-xl p-3 bg-slate-50">
            <p class="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Kategori</p>
            <p class="mt-0.5 font-display text-lg font-extrabold text-slate-900">${escapeHtml(a.category)}</p>
          </div>
        </div>
      </div>
    </section>

    <div class="grid gap-4 @3xl:grid-cols-3">
      <div class="space-y-4 @3xl:col-span-2">
        <section class="card p-5">
          ${sectionTitle('Deskripsi Prestasi', 'Latar belakang dan gambaran kegiatan')}
          <div class="mt-3 flex gap-3">
            <span class="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-slate-50 text-slate-400">${icon(
              'quote',
              'h-4 w-4',
            )}</span>
            <p class="text-sm leading-relaxed text-slate-600">${escapeHtml(a.description)}</p>
          </div>
        </section>

        <section class="card p-5">
          ${sectionTitle('Capaian', 'Hasil dan dampak yang diraih')}
          <div class="mt-3 flex gap-3 rounded-xl bg-emerald-50/50 p-4">
            <span class="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-emerald-100 text-emerald-600">${icon(
              'check',
              'h-4 w-4',
            )}</span>
            <p class="text-sm leading-relaxed text-slate-700">${escapeHtml(a.outcome)}</p>
          </div>
        </section>

        ${
          pub
            ? `<section class="card @container p-5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 class="font-display text-base font-bold text-slate-900">Publikasi & Indeksasi</h2>
              <p class="mt-0.5 text-xs text-slate-500">Karya ilmiah ini terindeks pada:</p>
            </div>
            ${publicationIndexBadge(pub.index, 'lg')}
          </div>
          ${
            pubRows.length
              ? `<dl class="mt-4 grid gap-x-4 gap-y-3 @md:grid-cols-2">
                ${pubRows
                  .map(
                    ([label, value]) => `<div class="rounded-xl bg-slate-50/60 p-3">
                      <dt class="text-[11px] uppercase tracking-wide text-slate-400">${escapeHtml(String(label))}</dt>
                      <dd class="mt-0.5 break-words text-sm font-semibold text-slate-700">${escapeHtml(String(value))}</dd>
                    </div>`,
                  )
                  .join('')}
              </dl>`
              : ''
          }
          ${
            pub.url
              ? `<a href="${escapeHtml(pub.url)}" target="_blank" rel="noopener noreferrer" class="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 transition hover:text-indigo-700">Buka tautan publikasi ${icon(
                  'external',
                  'h-3.5 w-3.5',
                )}</a>`
              : ''
          }
        </section>`
            : ''
        }
      </div>

      <div class="space-y-4">
        <section class="card p-5">
          ${sectionTitle('Mahasiswa Berprestasi')}
          <a href="#/mahasiswa/${encodeURIComponent(a.nim)}" data-nav class="mt-3 flex items-center gap-3 rounded-xl p-3 transition hover:border-indigo-200 hover:bg-indigo-50/40">
            ${avatar({ name: a.studentName }, 'lg')}
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-bold text-slate-900">${escapeHtml(a.studentName)}</p>
              <p class="text-[11px] text-slate-400">${escapeHtml(a.nim)} &middot; Angkatan ${escapeHtml(
                String(a.angkatan),
              )}</p>
              ${
                student
                  ? `<p class="mt-1 text-[11px] text-slate-500">IPK ${student.ipk.toFixed(2)} &middot; Peringkat #${
                      student.rank ?? '-'
                    }</p>`
                  : ''
              }
            </div>
            ${student ? `<span class="shrink-0 text-indigo-500">${icon('arrowRight', 'h-4 w-4')}</span>` : ''}
          </a>
          ${
            student
              ? `<div class="mt-3 flex flex-wrap items-center gap-1.5">
                  ${statusBadge(student.status)}
                  <span class="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">${escapeHtml(
                    student.prodi,
                  )}</span>
                  <span class="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">${student.metrics.totalAchievements} prestasi</span>
                </div>`
              : ''
          }
        </section>

        <section class="card p-5">
          ${sectionTitle('Detail Pelaksanaan')}
          <dl class="mt-3 space-y-2.5">
            ${metaRows
              .map(
                ([label, value]) => `<div class="flex items-start justify-between gap-3 border-b border-slate-100 pb-2.5 last:border-0 last:pb-0">
                  <dt class="text-xs text-slate-400">${escapeHtml(String(label))}</dt>
                  <dd class="min-w-0 break-words text-right text-sm font-semibold text-slate-700">${escapeHtml(String(value))}</dd>
                </div>`,
              )
              .join('')}
          </dl>
        </section>

        <section class="card p-5">
          ${sectionTitle('Status Data')}
          <div class="mt-3 flex items-center gap-2.5">
            ${
              a.custom
                ? `<span class="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-amber-50 text-amber-600">${icon(
                    'plus',
                    'h-4 w-4',
                  )}</span>
                <div>
                  <p class="text-sm font-semibold text-slate-800">Data manual</p>
                  <p class="text-[11px] text-slate-400">Ditambahkan melalui aplikasi</p>
                </div>`
                : `<span class="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-600">${icon(
                    'check',
                    'h-4 w-4',
                  )}</span>
                <div>
                  <p class="text-sm font-semibold text-slate-800">Terverifikasi</p>
                  <p class="text-[11px] text-slate-400">Data prestasi resmi program studi</p>
                </div>`
            }
          </div>
        </section>
      </div>
    </div>
  </div>`;
}
