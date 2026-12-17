import { getAllSubmissions, getCurrentStudent, getRole, ROLES, STATUS } from '../store';
import { avatar, categoryBadge, escapeHtml, levelBadge, rankMedal, submissionStatusBadge } from '../ui';
import { icon } from '../icons';
import { emptyState, sectionTitle } from '../shared';
import { openValidationModal } from '../modal';

function fmtDate(value) {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '-' : d.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
}

export function pagePengajuan() {
  const page = document.getElementById('page');
  const student = getCurrentStudent();

  if (getRole() !== ROLES.MAHASISWA) {
    page.innerHTML = emptyState('Halaman khusus mahasiswa', 'Silakan masuk dengan akun mahasiswa untuk mengajukan prestasi.');
    return;
  }

  if (!student) {
    page.innerHTML = emptyState(
      'Akun belum tertaut',
      'Akun Anda belum terhubung ke data mahasiswa. Hubungi Staf TU untuk menautkan akun.',
    );
    return;
  }

  const submissions = getAllSubmissions().filter((a) => a.studentId === student.id);
  const count = (status) => submissions.filter((a) => a.status === status).length;

  const summary = [
    { label: 'Menunggu Staf TU', value: count(STATUS.PENDING_TU), tone: 'bg-amber-50 text-amber-700', icon: 'bell' },
    { label: 'Menunggu Dosen', value: count(STATUS.PENDING_DOSEN), tone: 'bg-sky-50 text-sky-600', icon: 'users' },
    { label: 'Terverifikasi', value: count(STATUS.VERIFIED), tone: 'bg-emerald-50 text-emerald-600', icon: 'check' },
    { label: 'Ditolak', value: count(STATUS.REJECTED), tone: 'bg-rose-50 text-rose-600', icon: 'close' },
  ];

  page.innerHTML = `
  <div class="space-y-4">
    <section class="relative overflow-hidden rounded-2xl bg-sky-500 p-5 @xl:p-6">
      <div class="flex flex-col gap-4 @xl:flex-row @xl:items-center @xl:justify-between">
        <div class="flex items-center gap-4">
          ${avatar(student, 'lg')}
          <div class="min-w-0">
            <p class="text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-100">Pengajuan Prestasi</p>
            <h2 class="font-display text-xl font-extrabold text-white @xl:text-2xl">${escapeHtml(student.name)}</h2>
            <p class="mt-0.5 text-sm text-sky-50">${escapeHtml(student.nim)} &middot; Angkatan ${student.angkatan}</p>
          </div>
        </div>
        <button type="button" data-action="add-achievement" class="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-sky-700 transition hover:bg-sky-50">
          ${icon('plus', 'h-4 w-4')} Ajukan Prestasi
        </button>
      </div>
    </section>

    <section class="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-3">
      ${summary
        .map(
          (s) => `<div class="card flex items-center gap-3 p-4">
            <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl ${s.tone}">${icon(s.icon, 'h-5 w-5')}</span>
            <div>
              <p class="font-display text-2xl font-extrabold text-slate-900">${s.value}</p>
              <p class="text-[11px] font-semibold text-slate-500">${s.label}</p>
            </div>
          </div>`,
        )
        .join('')}
    </section>

    <section class="card p-5">
      ${sectionTitle('Riwayat Pengajuan', 'Pantau status validasi setiap prestasi yang Anda ajukan.', `<button type="button" data-action="add-achievement" class="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700">${icon('plus', 'h-4 w-4')} Ajukan Prestasi</button>`)}
      <div class="mt-4 space-y-2.5" id="pengajuanList"></div>
    </section>
  </div>`;

  const listEl = document.getElementById('pengajuanList');
  if (!submissions.length) {
    listEl.innerHTML = emptyState(
      'Belum ada pengajuan',
      'Klik tombol "Ajukan Prestasi" untuk mengirim capaian akademik atau non-akademik Anda.',
    );
  } else {
    listEl.innerHTML = submissions
      .map(
        (a) => `<div class="flex flex-col gap-3 rounded-xl bg-slate-50 p-4 @xl:flex-row @xl:items-center">
          <span class="shrink-0">${rankMedal(a.rank)}</span>
          <div class="min-w-0 flex-1">
            <p class="text-sm font-semibold text-slate-800">${escapeHtml(a.title)}</p>
            <p class="mt-0.5 text-[11px] text-slate-400">${escapeHtml(a.field)} &middot; ${escapeHtml(a.organizer)} &middot; ${a.year} &middot; Diajukan ${escapeHtml(fmtDate(a.submittedAt))}</p>
            <div class="mt-2 flex flex-wrap items-center gap-1.5">
              ${categoryBadge(a.category)}
              ${levelBadge(a.level)}
              ${submissionStatusBadge(a.status)}
            </div>
          </div>
          <button type="button" data-open-validation="${a.id}" class="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-slate-600   transition hover:bg-slate-100">
            ${icon('eye', 'h-4 w-4')} Detail
          </button>
        </div>`,
      )
      .join('');
  }

  page.querySelectorAll('[data-open-validation]').forEach((btn) => {
    btn.addEventListener('click', () => openValidationModal(btn.dataset.openValidation));
  });
}
