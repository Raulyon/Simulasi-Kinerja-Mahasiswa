import { getAllStudents, getProfile, getCurrentUser, profileInitials, EDUCATION_LEVELS } from '../store';
import { escapeHtml } from '../ui';
import { icon } from '../icons';

export function pageProfile() {
  const page = document.getElementById('page');
  const profile = getProfile();
  const user = getCurrentUser();
  const students = getAllStudents();
  const totalStudents = students.length;
  const outstanding = students.filter((s) => s.metrics.isOutstanding).length;
  const totalAchievements = students.reduce((sum, s) => sum + s.metrics.totalAchievements, 0);
  const initials = profileInitials(profile.name);
  const edu = profile.education || {};
  const eduFilled = EDUCATION_LEVELS.filter((lv) => edu[lv.key]?.school);
  const lastEdu = [...eduFilled].reverse().find((lv) => ['S3', 'S2', 'S1'].includes(lv.key));
  const alma = profile.alma || (lastEdu ? edu[lastEdu.key].school : '');

  page.innerHTML = `
  <div class="space-y-4">
    <section class="overflow-hidden rounded-2xl bg-white">
      <div class="relative h-32 overflow-hidden bg-sky-500 @xl:h-40 @3xl:h-48 @6xl:h-56">
        ${profile.banner ? `<img src="${escapeHtml(profile.banner)}" alt="Banner profil" class="absolute inset-0 h-full w-full select-none object-cover object-center" draggable="false" />` : ''}
        <button type="button" data-action="edit-profile" class="absolute right-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-lg bg-black/30 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-black/45">
          ${icon('camera', 'h-3.5 w-3.5')} Ubah Banner
        </button>
      </div>
      <div class="px-5 pb-6 @xl:px-6">
        <div class="-mt-12 flex flex-col gap-4 @xl:flex-row @xl:items-start @xl:justify-between">
          <div class="flex items-start gap-4">
            <span class="relative z-10 grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-full bg-sky-500 text-2xl font-bold text-white ring-4 ring-white">
              ${profile.photo ? `<img src="${escapeHtml(profile.photo)}" alt="Foto profil" class="h-full w-full object-cover" />` : escapeHtml(initials)}
            </span>
            <div class="mt-14 min-w-0">
              <h1 class="font-display text-2xl font-extrabold text-slate-900">${escapeHtml(profile.name)}</h1>
              <p class="mt-1 text-sm text-slate-500">${escapeHtml(profile.role || 'Dosen / Staf Prodi Sistem Informasi')}</p>
              <p class="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                <span class="inline-flex items-center gap-1.5">${icon('mail', 'h-3.5 w-3.5 text-slate-400')}${escapeHtml(profile.email || '-')}</span>
                <span class="inline-flex items-center gap-1.5">${icon('book', 'h-3.5 w-3.5 text-slate-400')}${escapeHtml(alma || 'Lulusan belum diisi')}</span>
              </p>
              <p class="mt-1.5 text-xs text-slate-400">Username: <span class="font-semibold text-slate-600">${escapeHtml(user?.username || '-')}</span></p>
            </div>
          </div>
          <div class="flex flex-wrap gap-2 @xl:mt-14">
            <button type="button" data-action="edit-profile" class="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700">
              ${icon('plus', 'h-4 w-4')} Edit Profil
            </button>
            <button type="button" data-action="logout" class="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-200">
              Keluar
            </button>
          </div>
        </div>

        <div class="mt-6 grid gap-4 @xl:grid-cols-3">
          <div class="rounded-xl bg-slate-50 p-5">
            <p class="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Mahasiswa</p>
            <p class="mt-2 font-display text-2xl font-extrabold text-slate-900">${totalStudents}</p>
          </div>
          <div class="rounded-xl bg-slate-50 p-5">
            <p class="text-xs font-semibold uppercase tracking-wider text-slate-400">Mahasiswa Berprestasi</p>
            <p class="mt-2 font-display text-2xl font-extrabold text-slate-900">${outstanding}</p>
          </div>
          <div class="rounded-xl bg-slate-50 p-5">
            <p class="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Prestasi Tercatat</p>
            <p class="mt-2 font-display text-2xl font-extrabold text-slate-900">${totalAchievements}</p>
          </div>
        </div>
      </div>
    </section>

    <div class="grid gap-4 @3xl:grid-cols-2">
      <section class="card p-5">
        <h2 class="font-display text-base font-bold text-slate-900">Informasi Akun</h2>
        <p class="mt-1 text-xs text-slate-500">Data profil dosen/staf yang tersimpan di sistem.</p>
        <div class="mt-5 space-y-3">
          <div class="flex items-center gap-4 rounded-xl p-4 bg-slate-50">
            <span class="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-sky-50 text-sky-600">${icon('users','h-4 w-4')}</span>
            <div class="min-w-0">
              <p class="text-xs font-semibold uppercase tracking-wider text-slate-400">Nama Lengkap</p>
              <p class="mt-1 text-sm font-semibold text-slate-800">${escapeHtml(profile.name || '-')}</p>
            </div>
          </div>
          <div class="flex items-center gap-4 rounded-xl p-4 bg-slate-50">
            <span class="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-sky-50 text-sky-600">${icon('building','h-4 w-4')}</span>
            <div class="min-w-0">
              <p class="text-xs font-semibold uppercase tracking-wider text-slate-400">Jabatan / Keterangan</p>
              <p class="mt-1 text-sm font-semibold text-slate-800">${escapeHtml(profile.role || '-')}</p>
            </div>
          </div>
          <div class="flex items-center gap-4 rounded-xl p-4 bg-slate-50">
            <span class="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-sky-50 text-sky-600">${icon('mail','h-4 w-4')}</span>
            <div class="min-w-0">
              <p class="text-xs font-semibold uppercase tracking-wider text-slate-400">Email</p>
              <p class="mt-1 text-sm font-semibold text-slate-800">${escapeHtml(profile.email || '-')}</p>
            </div>
          </div>
          <div class="flex items-center gap-4 rounded-xl p-4 bg-slate-50">
            <span class="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-sky-50 text-sky-600">${icon('book','h-4 w-4')}</span>
            <div class="min-w-0">
              <p class="text-xs font-semibold uppercase tracking-wider text-slate-400">Lulusan Universitas</p>
              <p class="mt-1 text-sm font-semibold text-slate-800">${escapeHtml(alma || '-')}</p>
            </div>
          </div>
          <div class="flex items-center gap-4 rounded-xl p-4 bg-slate-50">
            <span class="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-sky-50 text-sky-600">${icon('phone','h-4 w-4')}</span>
            <div class="min-w-0">
              <p class="text-xs font-semibold uppercase tracking-wider text-slate-400">No. HP</p>
              <p class="mt-1 text-sm font-semibold text-slate-800">${escapeHtml(profile.phone || '-')}</p>
            </div>
          </div>
        </div>
      </section>

      <section class="card p-5">
        <h2 class="font-display text-base font-bold text-slate-900">Akses &amp; Keamanan</h2>
        <p class="mt-1 text-xs text-slate-500">Pengaturan akses akun SIMPRESI.</p>
        <div class="mt-5 space-y-3">
          <div class="rounded-xl p-4 bg-slate-50">
            <p class="text-xs font-semibold uppercase tracking-wider text-slate-400">Username</p>
            <p class="mt-1.5 text-sm font-semibold text-slate-800">${escapeHtml(user?.username || '-')}</p>
          </div>
          <div class="rounded-xl p-4 bg-slate-50">
            <p class="text-xs font-semibold uppercase tracking-wider text-slate-400">Status Sesi</p>
            <p class="mt-1.5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-600"><span class="h-2 w-2 rounded-full bg-emerald-500"></span>Sedang masuk</p>
          </div>
          <div class="rounded-xl bg-sky-50 p-5">
            <p class="text-sm font-semibold text-slate-900">Kelola profil</p>
            <p class="mt-1.5 text-xs leading-relaxed text-slate-600">Anda dapat memperbarui nama, jabatan, kontak, dan foto profil dari tombol di bawah ini.</p>
            <button type="button" data-action="edit-profile" class="mt-4 inline-flex items-center gap-2 rounded-xl bg-sky-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-600">
              Edit Profil
            </button>
          </div>
        </div>
      </section>
    </div>

    <section class="card p-5">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 class="font-display text-base font-bold text-slate-900">Riwayat Pendidikan</h2>
          <p class="mt-1 text-xs text-slate-500">Jalur pendidikan dari SD hingga S3.</p>
        </div>
        <button type="button" data-action="edit-profile" class="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-200">Ubah</button>
      </div>
      <div class="mt-5 grid gap-3 @xl:grid-cols-2 @5xl:grid-cols-3">
        ${EDUCATION_LEVELS.map((lv, i) => {
          const row = edu[lv.key] || {};
          const filled = Boolean(row.school);
          return `<div class="flex items-center gap-4 rounded-xl bg-slate-50 p-4">
            <span class="grid h-10 w-10 shrink-0 place-items-center rounded-lg ${filled ? 'bg-[#1e3a8a] text-white' : 'bg-sky-50 text-sky-600'} text-xs font-extrabold">${lv.key}</span>
            <div class="min-w-0">
              <p class="text-xs font-semibold uppercase tracking-wider text-slate-400">${lv.label}</p>
              <p class="mt-1 truncate text-sm font-semibold ${filled ? 'text-slate-800' : 'text-slate-400'}">${filled ? escapeHtml(row.school) : 'Belum diisi'}</p>
              ${filled && row.year ? `<p class="mt-0.5 text-[11px] text-slate-400">Lulus ${escapeHtml(row.year)}</p>` : ''}
            </div>
          </div>`;
        }).join('')}
      </div>
    </section>
  </div>`;
}
