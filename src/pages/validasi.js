import { getAllSubmissions, getRole, ROLES, STATUS, STATUS_LABELS } from '../store';
import { avatar, categoryBadge, escapeHtml, levelBadge, rankMedal, submissionStatusBadge } from '../ui';
import { icon } from '../icons';
import { emptyState, sectionTitle } from '../shared';
import { openValidationModal } from '../modal';

function fmtDate(value) {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '-' : d.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
}

export function pageValidasi() {
  const page = document.getElementById('page');
  const role = getRole();

  if (role !== ROLES.STAFF_TU && role !== ROLES.DOSEN) {
    page.innerHTML = emptyState('Akses terbatas', 'Halaman validasi hanya untuk Staf TU dan Dosen Pembimbing.');
    return;
  }

  const isTU = role === ROLES.STAFF_TU;
  const stageStatus = isTU ? STATUS.PENDING_TU : STATUS.PENDING_DOSEN;
  const submissions = getAllSubmissions();
  const queue = submissions.filter((a) => a.status === stageStatus);
  const verified = submissions.filter((a) => a.status === STATUS.VERIFIED).length;
  const rejected = submissions.filter((a) => a.status === STATUS.REJECTED).length;

  const title = isTU ? 'Validasi Tahap 1 — Staf TU' : 'Validasi Tahap 2 — Dosen Pembimbing';
  const subtitle = isTU
    ? 'Periksa pengajuan mahasiswa, lalu teruskan ke Dosen Pembimbing untuk validasi tahap 2.'
    : 'Validasi akhir pengajuan yang telah disetujui Staf TU. Data yang disetujui langsung masuk sistem.';

  const summary = [
    { label: isTU ? 'Perlu Validasi TU' : 'Perlu Validasi Dosen', value: queue.length, tone: 'bg-amber-50 text-amber-700', icon: 'bell' },
    { label: 'Terverifikasi', value: verified, tone: 'bg-emerald-50 text-emerald-600', icon: 'check' },
    { label: 'Ditolak', value: rejected, tone: 'bg-rose-50 text-rose-600', icon: 'close' },
    { label: 'Total Pengajuan', value: submissions.length, tone: 'bg-sky-50 text-sky-600', icon: 'trophy' },
  ];

  page.innerHTML = `
  <div class="space-y-4">
    <section class="card p-5">
      <div class="flex flex-col gap-2 @xl:flex-row @xl:items-center @xl:justify-between">
        <div>
          <h2 class="font-display text-xl font-extrabold text-slate-900">${title}</h2>
          <p class="mt-1 max-w-2xl text-sm text-slate-500">${subtitle}</p>
        </div>
        <span class="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
          ${icon('filter', 'h-3.5 w-3.5')} Alur: Mahasiswa → Staf TU → Dosen → Sistem
        </span>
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

    <section class="card overflow-hidden">
      <div class="flex flex-wrap items-center gap-2   p-3">
        <button type="button" data-tab="queue" class="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white">Perlu Validasi (${queue.length})</button>
        <button type="button" data-tab="all" class="rounded-lg bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-200">Semua Pengajuan (${submissions.length})</button>
      </div>
      <div class="p-3" id="validasiList"></div>
    </section>
  </div>`;

  const listEl = document.getElementById('validasiList');
  const tabs = page.querySelectorAll('[data-tab]');

  const renderItems = (list) => {
    if (!list.length) {
      listEl.innerHTML = emptyState(
        isTU ? 'Tidak ada pengajuan baru' : 'Tidak ada pengajuan untuk divalidasi',
        isTU
          ? 'Pengajuan dari mahasiswa akan muncul di sini untuk divalidasi tahap 1.'
          : 'Pengajuan yang sudah disetujui Staf TU akan muncul di sini untuk validasi akhir.',
      );
      return;
    }

    listEl.innerHTML = list
      .map((a) => {
        const actionable = a.status === stageStatus;
        const submitted = a.submittedByName ? ` oleh ${escapeHtml(a.submittedByName)}` : '';
        return `<div class="flex flex-col gap-3 rounded-xl bg-slate-50 p-4 @xl:flex-row @xl:items-center">
          <div class="flex items-center gap-3 @xl:w-56">
            ${avatar({ name: a.studentName }, 'sm')}
            <div class="min-w-0">
              <p class="truncate text-sm font-semibold text-slate-800">${escapeHtml(a.studentName)}</p>
              <p class="text-[11px] text-slate-400">${escapeHtml(a.nim)} &middot; ${a.angkatan}</p>
            </div>
          </div>
          <div class="min-w-0 flex-1">
            <div class="flex items-start gap-2">
              <span class="mt-0.5 shrink-0">${rankMedal(a.rank)}</span>
              <div class="min-w-0">
                <p class="text-sm font-semibold text-slate-800">${escapeHtml(a.title)}</p>
                <p class="mt-0.5 text-[11px] text-slate-400">${escapeHtml(a.field)} &middot; ${escapeHtml(a.organizer)} &middot; ${a.year}</p>
                <p class="mt-0.5 text-[11px] text-slate-400">Diajukan ${escapeHtml(fmtDate(a.submittedAt))}${submitted}</p>
              </div>
            </div>
            <div class="mt-2 flex flex-wrap items-center gap-1.5">
              ${categoryBadge(a.category)}
              ${levelBadge(a.level)}
              ${submissionStatusBadge(a.status)}
            </div>
          </div>
          <button type="button" data-open-validation="${a.id}" class="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl ${
            actionable ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-white text-slate-600   hover:bg-slate-100'
          } px-3.5 py-2.5 text-xs font-semibold transition">
            ${icon(actionable ? 'check' : 'eye', 'h-4 w-4')} ${actionable ? 'Validasi' : 'Detail'}
          </button>
        </div>`;
      })
      .join('');
  };

  const bindDetail = () => {
    listEl.querySelectorAll('[data-open-validation]').forEach((btn) => {
      btn.addEventListener('click', () => openValidationModal(btn.dataset.openValidation));
    });
  };

  const renderTab = (tab) => {
    renderItems(tab === 'queue' ? queue : submissions);
    bindDetail();
  };

  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      tabs.forEach((t) => {
        t.classList.remove('bg-slate-900', 'text-white');
        t.classList.add('bg-slate-100', 'text-slate-600');
      });
      btn.classList.remove('bg-slate-100', 'text-slate-600');
      btn.classList.add('bg-slate-900', 'text-white');
      renderTab(btn.dataset.tab);
    });
  });

  renderTab('queue');
}
