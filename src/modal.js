import {
  addAchievement,
  addStudent,
  getAllStudents,
  getAllSubmissions,
  getAchievementsDetailed,
  removeCustomAchievement,
  getProfile,
  updateProfile,
  login,
  logout,
  DEMO_USERS,
  ROLE_LABELS,
  getRole,
  getCurrentUser,
  getCurrentStudent,
  validateSubmission,
  rejectSubmission,
  ROLES,
  STATUS,
  STATUS_LABELS,
} from './store';
import { LEVELS, CATEGORIES, RANKS, FIELDS, PUBLICATION_INDEX } from './data';
import {
  avatar,
  categoryBadge,
  escapeHtml,
  levelBadge,
  publicationIndexBadge,
  rankMedal,
  submissionStatusBadge,
  toast,
} from './ui';
import { icon } from './icons';
import { EDUCATION_LEVELS } from './store';

function options(list, selected = '') {
  return list
    .map((v) => `<option value="${v}" ${v === selected ? 'selected' : ''}>${v}</option>`)
    .join('');
}

const PROOF_MAX_BYTES = 800 * 1024;

function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function proofSection(item) {
  if (!item?.proofUrl && !item?.proofFile?.dataUrl) return '';
  const file = item.proofFile;
  const isImage = file?.type?.startsWith('image/') && file?.dataUrl;
  const fileBlock = isImage
    ? `<a href="${file.dataUrl}" target="_blank" rel="noopener noreferrer" class="mt-2 block">
        <img src="${file.dataUrl}" alt="Bukti prestasi" class="max-h-56 w-full rounded-lg   object-contain" />
      </a>`
    : file?.dataUrl
      ? `<a href="${file.dataUrl}" download="${escapeHtml(file.name || 'bukti')}" class="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-700 hover:text-indigo-600">${icon('download', 'h-4 w-4')} Unduh ${escapeHtml(file.name || 'dokumen bukti')}</a>`
      : '';
  return `<section>
    <p class="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">Bukti Prestasi</p>
    <div class="space-y-2 rounded-xl bg-slate-50 p-3">
      ${
        item.proofUrl
          ? `<a href="${escapeHtml(item.proofUrl)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 break-all text-sm font-semibold text-sky-700 hover:text-sky-600">${icon('external', 'h-4 w-4 shrink-0')} Buka tautan bukti</a>`
          : ''
      }
      ${fileBlock}
    </div>
  </section>`;
}

export function openAddModal(presetStudentId = '') {
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) return;

  if (getRole() !== ROLES.MAHASISWA) {
    toast('Hanya mahasiswa yang dapat mengajukan prestasi.');
    return;
  }

  const currentStudent = getCurrentStudent();
  if (!currentStudent) {
    toast('Akun Anda belum tertaut ke data mahasiswa.');
    return;
  }

  const students = getAllStudents().sort((a, b) => a.name.localeCompare(b.name));
  const targetStudentId = currentStudent.id;
  const selectableStudents = students.filter((s) => s.id === targetStudentId);
  const currentYear = new Date().getFullYear();

  modalRoot.innerHTML = `
  <div id="modalOverlay" class="fixed inset-0 z-[70] flex items-end justify-center bg-slate-900/50 p-0  sm:items-center sm:p-4">
    <div class="w-full max-w-lg max-h-[calc(92dvh/var(--ui-zoom,1))] overflow-y-auto overflow-x-hidden rounded-t-2xl bg-white sm:max-h-[calc(90vh/var(--ui-zoom,1))] sm:rounded-2xl" style="animation: pop .25s ease both">
      <div class="flex items-start justify-between   px-5 py-4">
        <div>
          <h2 class="font-display text-lg font-bold text-slate-900">Ajukan Prestasi Mahasiswa</h2>
          <p class="text-xs text-slate-500">Pengajuan akan divalidasi Staf TU, lalu Dosen Pembimbing.</p>
        </div>
        <button type="button" id="modalClose" class="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600" aria-label="Tutup">
          ${icon('close', 'h-4 w-4')}
        </button>
      </div>

      <form id="achievementForm" class="space-y-3.5 px-5 py-4">
        <label class="block">
          <span class="mb-1 block text-xs font-semibold text-slate-600">Mahasiswa</span>
          <select name="studentId" required class="h-11 w-full rounded-xl bg-slate-100 px-3 text-sm text-slate-700    ">
            ${selectableStudents
              .map(
                (s) =>
                  `<option value="${s.id}" selected>${escapeHtml(s.name)} - ${s.nim}</option>`,
              )
              .join('')}
          </select>
        </label>

        <label class="block">
          <span class="mb-1 block text-xs font-semibold text-slate-600">Judul Prestasi</span>
          <input name="title" required maxlength="120" placeholder="Contoh: Juara 1 Lomba UI/UX Nasional"
            class="h-11 w-full rounded-xl bg-slate-100 px-3 text-sm text-slate-700  placeholder:text-slate-400   " />
        </label>

        <div class="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
          <label class="block">
            <span class="mb-1 block text-xs font-semibold text-slate-600">Kategori</span>
            <select name="category" class="h-11 w-full rounded-xl bg-slate-100 px-3 text-sm text-slate-700    ">
              ${options(CATEGORIES, 'Non-Akademik')}
            </select>
          </label>
          <label class="block">
            <span class="mb-1 block text-xs font-semibold text-slate-600">Bidang</span>
            <select name="field" class="h-11 w-full rounded-xl bg-slate-100 px-3 text-sm text-slate-700    ">
              ${options(FIELDS, 'Teknologi')}
            </select>
          </label>
          <label class="block">
            <span class="mb-1 block text-xs font-semibold text-slate-600">Tingkat</span>
            <select name="level" class="h-11 w-full rounded-xl bg-slate-100 px-3 text-sm text-slate-700    ">
              ${options(LEVELS, 'Nasional')}
            </select>
          </label>
          <label class="block">
            <span class="mb-1 block text-xs font-semibold text-slate-600">Peringkat</span>
            <select name="rank" class="h-11 w-full rounded-xl bg-slate-100 px-3 text-sm text-slate-700    ">
              ${options(RANKS, 'Juara 1')}
            </select>
          </label>
          <label class="block">
            <span class="mb-1 block text-xs font-semibold text-slate-600">Tahun</span>
            <input name="year" type="number" min="2018" max="${currentYear + 1}" value="${currentYear}" required
              class="h-11 w-full rounded-xl bg-slate-100 px-3 text-sm text-slate-700    " />
          </label>
          <label class="block">
            <span class="mb-1 block text-xs font-semibold text-slate-600">Penyelenggara</span>
            <input name="organizer" maxlength="80" placeholder="Instansi / lembaga"
              class="h-11 w-full rounded-xl bg-slate-100 px-3 text-sm text-slate-700  placeholder:text-slate-400   " />
          </label>
        </div>

        <div id="pubFields" class="hidden space-y-3 rounded-xl bg-indigo-50/40 p-3">
          <p class="text-xs font-semibold text-indigo-700">Detail Publikasi</p>
          <div class="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
            <label class="block">
              <span class="mb-1 block text-xs font-semibold text-slate-600">Indeksasi</span>
              <select name="index" class="h-11 w-full rounded-xl bg-slate-100 px-3 text-sm text-slate-700    ">
                ${options(PUBLICATION_INDEX, 'Sinta 2')}
              </select>
            </label>
            <label class="block">
              <span class="mb-1 block text-xs font-semibold text-slate-600">Jurnal / Penerbit</span>
              <input name="journal" maxlength="100" placeholder="Nama jurnal / penerbit"
                class="h-11 w-full rounded-xl bg-slate-100 px-3 text-sm text-slate-700  placeholder:text-slate-400   " />
            </label>
            <label class="block">
              <span class="mb-1 block text-xs font-semibold text-slate-600">Volume / No.</span>
              <input name="volume" maxlength="60" placeholder="Vol. 1 No. 1 (2024)"
                class="h-11 w-full rounded-xl bg-slate-100 px-3 text-sm text-slate-700  placeholder:text-slate-400   " />
            </label>
            <label class="block">
              <span class="mb-1 block text-xs font-semibold text-slate-600">DOI / URL</span>
              <input name="doi" maxlength="160" placeholder="10.xxxx/... atau https://..."
                class="h-11 w-full rounded-xl bg-slate-100 px-3 text-sm text-slate-700  placeholder:text-slate-400   " />
            </label>
          </div>
        </div>

        <label class="block">
          <span class="mb-1 block text-xs font-semibold text-slate-600">Deskripsi <span class="font-normal text-slate-400">(opsional)</span></span>
          <textarea name="description" rows="3" maxlength="600" placeholder="Jelaskan latar belakang atau isi prestasi..."
            class="w-full rounded-xl bg-slate-100 px-3 py-2.5 text-sm text-slate-700  placeholder:text-slate-400   "></textarea>
        </label>
        <label class="block">
          <span class="mb-1 block text-xs font-semibold text-slate-600">Capaian <span class="font-normal text-slate-400">(opsional)</span></span>
          <textarea name="outcome" rows="2" maxlength="400" placeholder="Hasil atau dampak yang dicapai..."
            class="w-full rounded-xl bg-slate-100 px-3 py-2.5 text-sm text-slate-700  placeholder:text-slate-400   "></textarea>
        </label>

        <div class="space-y-3 rounded-xl bg-sky-50/60 p-3">
          <div>
            <p class="text-xs font-semibold text-sky-700">Bukti Prestasi <span class="text-rose-500">*</span></p>
            <p class="text-[11px] text-slate-500">Lampirkan bukti lengkap agar Staf TU dan Dosen Pembimbing dapat memverifikasi.</p>
          </div>
          <label class="block">
            <span class="mb-1 block text-xs font-semibold text-slate-600">Tautan Bukti / Sertifikat (URL)</span>
            <input name="proofUrl" type="url" required maxlength="300" placeholder="https://drive.google.com/... atau tautan sertifikat"
              class="h-11 w-full rounded-xl bg-white px-3 text-sm text-slate-700  placeholder:text-slate-400   " />
          </label>
          <label class="block">
            <span class="mb-1 block text-xs font-semibold text-slate-600">Unggah Dokumen / Foto <span class="font-normal text-slate-400">(opsional, maks 800 KB)</span></span>
            <input name="proofFile" type="file" accept="image/*,application/pdf"
              class="w-full rounded-xl bg-white px-3 py-2 text-sm text-slate-600  file:mr-3 file:rounded-lg  file:bg-indigo-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-indigo-700" />
          </label>
        </div>

        <p id="formError" class="hidden rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600"></p>

        <div class="flex items-center justify-end gap-2   pt-3.5">
          <button type="button" id="modalCancel" class="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-500 transition hover:bg-slate-100">Batal</button>
          <button type="submit" class="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700">
            ${icon('check', 'h-4 w-4')} Kirim Pengajuan
          </button>
        </div>
      </form>
    </div>
  </div>`;

  const overlay = document.getElementById('modalOverlay');
  const close = () => closeModal();
  document.getElementById('modalClose').addEventListener('click', close);
  document.getElementById('modalCancel').addEventListener('click', close);
  overlay.addEventListener('mousedown', (e) => {
    if (e.target === overlay) close();
  });

  const form = document.getElementById('achievementForm');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    const errorEl = document.getElementById('formError');
    const showError = (message) => {
      errorEl.textContent = message;
      errorEl.classList.remove('hidden');
    };
    errorEl.classList.add('hidden');

    if (!data.studentId || data.studentId !== targetStudentId) {
      return showError('Pengajuan hanya dapat dilakukan untuk akun mahasiswa Anda.');
    }
    if (!data.title.trim()) return showError('Judul prestasi wajib diisi.');

    const proofUrl = String(data.proofUrl || '').trim();
    if (!proofUrl) return showError('Tautan bukti prestasi wajib diisi.');
    if (!/^https?:\/\//i.test(proofUrl)) return showError('Tautan bukti harus diawali http:// atau https://.');

    const payload = {
      studentId: targetStudentId,
      title: data.title.trim(),
      category: data.category,
      field: data.field,
      level: data.level,
      rank: data.rank,
      year: data.year,
      organizer: data.organizer.trim() || '-',
      proofUrl,
    };
    if (data.description.trim()) payload.description = data.description.trim();
    if (data.outcome.trim()) payload.outcome = data.outcome.trim();
    if (data.field === 'Publikasi') {
      const doi = data.doi.trim();
      payload.publication = {
        index: data.index || 'Belum diindeks',
        journal: data.journal.trim(),
        volume: data.volume.trim(),
        doi: /^https?:\/\//i.test(doi) ? '' : doi,
        url: /^https?:\/\//i.test(doi) ? doi : '',
      };
    }

    const file = form.querySelector('input[name="proofFile"]')?.files?.[0];
    if (file) {
      if (file.size > PROOF_MAX_BYTES) return showError('Ukuran file bukti maksimal 800 KB.');
      try {
        payload.proofFile = { name: file.name, type: file.type, dataUrl: await readFileAsDataURL(file) };
      } catch {
        return showError('Gagal membaca file bukti. Coba file lain.');
      }
    }

    addAchievement(payload);

    closeModal();
    if (typeof window.__simpresiRefresh === 'function') window.__simpresiRefresh();
    toast('Pengajuan terkirim. Menunggu validasi Staf TU.');
  });

  const fieldEl = form.querySelector('select[name="field"]');
  const pubFields = document.getElementById('pubFields');
  const togglePub = () => pubFields.classList.toggle('hidden', fieldEl.value !== 'Publikasi');
  fieldEl.addEventListener('change', togglePub);
  togglePub();

  const firstField = form.querySelector('select[name="studentId"]');
  if (!presetStudentId) setTimeout(() => firstField?.focus(), 50);
}

export function openAchievementDetailModal(id) {
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) return;
  const a = getAchievementsDetailed().find((x) => x.id === id);
  if (!a) return;
  const canManage = getRole() === ROLES.STAFF_TU;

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
    ['Tingkat', a.level],
    ['Peringkat', a.rank],
    ['Tahun', a.year],
    ['Penyelenggara', a.organizer],
  ];

  modalRoot.innerHTML = `
  <div id="modalOverlay" class="fixed inset-0 z-[70] flex items-end justify-center bg-slate-900/50 p-0  sm:items-center sm:p-4">
    <div class="w-full max-w-2xl max-h-[calc(92dvh/var(--ui-zoom,1))] overflow-y-auto overflow-x-hidden rounded-t-2xl bg-white sm:max-h-[calc(90vh/var(--ui-zoom,1))] sm:rounded-2xl" style="animation: pop .25s ease both">
      <div class="sticky top-0 z-10 flex items-start justify-between gap-3   bg-white/95 px-5 py-4 ">
        <div class="flex items-start gap-3">
          <span class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-slate-50">${rankMedal(a.rank)}</span>
          <div class="min-w-0">
            <h2 class="font-display text-lg font-bold leading-snug text-slate-900">${escapeHtml(a.title)}</h2>
            <div class="mt-1.5 flex flex-wrap items-center gap-1.5">
              ${categoryBadge(a.category)}
              ${levelBadge(a.level)}
              <span class="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">${escapeHtml(
                a.rank,
              )}</span>
            </div>
          </div>
        </div>
        <button type="button" id="modalClose" class="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600" aria-label="Tutup">
          ${icon('close', 'h-4 w-4')}
        </button>
      </div>

      <div class="space-y-5 px-5 py-4">
        <a id="detailStudentLink" href="#/mahasiswa/${encodeURIComponent(a.nim)}" class="flex items-center gap-3 rounded-xl p-3 transition  hover:bg-indigo-50/40">
          ${avatar({ name: a.studentName }, 'md')}
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-semibold text-slate-900">${escapeHtml(a.studentName)}</p>
            <p class="text-[11px] text-slate-400">${escapeHtml(a.nim)} &middot; Angkatan ${escapeHtml(
              String(a.angkatan),
            )}</p>
          </div>
          <span class="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-indigo-600">Lihat profil ${icon(
            'arrowRight',
            'h-3.5 w-3.5',
          )}</span>
        </a>

        <section>
          <p class="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">${icon(
            'quote',
            'h-3.5 w-3.5',
          )} Deskripsi</p>
          <p class="text-sm leading-relaxed text-slate-600">${escapeHtml(a.description)}</p>
        </section>

        ${proofSection(a)}

        <section class="rounded-xl bg-emerald-50/50 p-3.5">
          <p class="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-600">${icon(
            'check',
            'h-3.5 w-3.5',
          )} Capaian</p>
          <p class="text-sm leading-relaxed text-slate-700">${escapeHtml(a.outcome)}</p>
        </section>

        ${
          pub
            ? `<section class="rounded-xl p-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <p class="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">${icon(
              'book',
              'h-3.5 w-3.5',
            )} Publikasi & Indeksasi</p>
            ${publicationIndexBadge(pub.index, 'lg')}
          </div>
          ${
            pubRows.length
              ? `<dl class="mt-3 grid gap-x-4 gap-y-2.5 sm:grid-cols-2">
                ${pubRows
                  .map(
                    ([label, value]) => `<div>
                      <dt class="text-[11px] text-slate-400">${escapeHtml(String(label))}</dt>
                      <dd class="break-words text-sm font-medium text-slate-700">${escapeHtml(String(value))}</dd>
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

        <section>
          <p class="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">Detail Pelaksanaan</p>
          <dl class="grid grid-cols-2 gap-2 sm:grid-cols-3">
            ${metaRows
              .map(
                ([label, value]) => `<div class="rounded-xl p-2.5 bg-slate-50">
                  <dt class="text-[10px] uppercase tracking-wide text-slate-400">${escapeHtml(String(label))}</dt>
                  <dd class="mt-0.5 break-words text-sm font-semibold text-slate-700">${escapeHtml(
                    String(value),
                  )}</dd>
                </div>`,
              )
              .join('')}
          </dl>
        </section>
      </div>

      <div class="flex items-center justify-end gap-2   px-5 py-3.5">
        ${
          a.custom && canManage
            ? `<button type="button" data-delete-ach="${a.id}" class="mr-auto inline-flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50">${icon(
                'close',
                'h-4 w-4',
              )} Hapus</button>`
            : ''
        }
        <button type="button" id="modalCancel" class="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-500 transition hover:bg-slate-100">Tutup</button>
      </div>
    </div>
  </div>`;

  const overlay = document.getElementById('modalOverlay');
  const close = () => closeModal();
  document.getElementById('modalClose').addEventListener('click', close);
  document.getElementById('modalCancel').addEventListener('click', close);
  document.getElementById('detailStudentLink').addEventListener('click', () => closeModal());
  overlay.addEventListener('mousedown', (e) => {
    if (e.target === overlay) close();
  });
}

export function openValidationModal(id) {
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) return;
  const a = getAllSubmissions().find((x) => x.id === id);
  if (!a) {
    toast('Pengajuan tidak ditemukan.');
    return;
  }

  const role = getRole();
  const status = a.status;
  const isTUStage = status === STATUS.PENDING_TU && role === ROLES.STAFF_TU;
  const isDosenStage = status === STATUS.PENDING_DOSEN && role === ROLES.DOSEN;
  const canAct = isTUStage || isDosenStage;
  const approveLabel = isDosenStage ? 'Validasi & Masukkan ke Sistem' : 'Setujui & Teruskan ke Dosen';

  const history = Array.isArray(a.history) ? a.history : [];
  const actionLabel = (h) => {
    if (h.action === 'submitted') return 'Pengajuan dikirim mahasiswa';
    if (h.action === 'approved') return h.role === ROLES.DOSEN ? 'Divalidasi Dosen Pembimbing' : 'Disetujui Staf TU';
    if (h.action === 'rejected') return h.role === ROLES.DOSEN ? 'Ditolak Dosen Pembimbing' : 'Ditolak Staf TU';
    return 'Aktivitas';
  };
  const fmtDate = (value) => {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? '-' : d.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
  };

  const metaRows = [
    ['Kategori', a.category],
    ['Bidang', a.field],
    ['Tingkat', a.level],
    ['Peringkat', a.rank],
    ['Tahun', String(a.year)],
    ['Penyelenggara', a.organizer],
  ];

  modalRoot.innerHTML = `
  <div id="modalOverlay" class="fixed inset-0 z-[70] flex items-end justify-center bg-slate-900/50 p-0  sm:items-center sm:p-4">
    <div class="w-full max-w-2xl max-h-[calc(92dvh/var(--ui-zoom,1))] overflow-y-auto overflow-x-hidden rounded-t-2xl bg-white sm:max-h-[calc(90vh/var(--ui-zoom,1))] sm:rounded-2xl" style="animation: pop .25s ease both">
      <div class="sticky top-0 z-10 flex items-start justify-between gap-3   bg-white/95 px-5 py-4 ">
        <div class="flex items-start gap-3">
          <span class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-slate-50">${rankMedal(a.rank)}</span>
          <div class="min-w-0">
            <h2 class="font-display text-lg font-bold leading-snug text-slate-900">${escapeHtml(a.title)}</h2>
            <div class="mt-1.5 flex flex-wrap items-center gap-1.5">
              ${categoryBadge(a.category)}
              ${levelBadge(a.level)}
              ${submissionStatusBadge(status)}
            </div>
          </div>
        </div>
        <button type="button" id="modalClose" class="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600" aria-label="Tutup">
          ${icon('close', 'h-4 w-4')}
        </button>
      </div>

      <div class="space-y-5 px-5 py-4">
        <div class="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
          ${avatar({ name: a.studentName }, 'md')}
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-semibold text-slate-900">${escapeHtml(a.studentName)}</p>
            <p class="text-[11px] text-slate-400">${escapeHtml(a.nim)} &middot; Angkatan ${escapeHtml(String(a.angkatan))}</p>
          </div>
          ${a.submittedAt ? `<span class="shrink-0 text-right text-[11px] text-slate-400">Diajukan<br>${escapeHtml(fmtDate(a.submittedAt))}</span>` : ''}
        </div>

        ${a.description ? `<section>
          <p class="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">Deskripsi</p>
          <p class="text-sm leading-relaxed text-slate-600">${escapeHtml(a.description)}</p>
        </section>` : ''}

        ${proofSection(a)}

        <section>
          <p class="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">Detail Pelaksanaan</p>
          <dl class="grid grid-cols-2 gap-2 sm:grid-cols-3">
            ${metaRows
              .map(
                ([label, value]) => `<div class="rounded-xl bg-slate-50 p-2.5">
                  <dt class="text-[10px] uppercase tracking-wide text-slate-400">${escapeHtml(String(label))}</dt>
                  <dd class="mt-0.5 break-words text-sm font-semibold text-slate-700">${escapeHtml(String(value))}</dd>
                </div>`,
              )
              .join('')}
          </dl>
        </section>

        <section>
          <p class="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">Riwayat Validasi</p>
          <ol class="space-y-2">
            ${history
              .map(
                (h) => `<li class="flex items-start gap-2.5 rounded-xl bg-slate-50 p-2.5">
                  <span class="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full ${
                    h.action === 'rejected' ? 'bg-rose-100 text-rose-600' : h.action === 'approved' ? 'bg-emerald-100 text-emerald-600' : 'bg-sky-100 text-sky-600'
                  }">${icon(h.action === 'rejected' ? 'close' : h.action === 'approved' ? 'check' : 'plus', 'h-3.5 w-3.5')}</span>
                  <div class="min-w-0 text-xs">
                    <p class="font-semibold text-slate-700">${escapeHtml(actionLabel(h))}</p>
                    <p class="text-[11px] text-slate-400">${escapeHtml(h.by || '-')} &middot; ${escapeHtml(fmtDate(h.at))}${h.note ? ` &middot; ${escapeHtml(h.note)}` : ''}</p>
                  </div>
                </li>`,
              )
              .join('') || `<li class="rounded-xl bg-slate-50 p-2.5 text-xs text-slate-400">Belum ada riwayat.</li>`}
          </ol>
        </section>

        ${
          canAct
            ? `<label class="block">
                <span class="mb-1 block text-xs font-semibold text-slate-600">Catatan Validasi <span class="font-normal text-slate-400">(opsional)</span></span>
                <textarea id="validationNote" rows="2" maxlength="300" placeholder="Tambahkan catatan untuk tahap berikutnya..."
                  class="w-full rounded-xl bg-slate-100 px-3 py-2.5 text-sm text-slate-700  placeholder:text-slate-400   "></textarea>
              </label>`
            : ''
        }
        <p id="validationError" class="hidden rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600"></p>
      </div>

      <div class="flex flex-wrap items-center justify-end gap-2   px-5 py-3.5">
        <button type="button" id="modalCancel" class="mr-auto rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-500 transition hover:bg-slate-100">Tutup</button>
        ${
          canAct
            ? `<button type="button" id="rejectBtn" class="inline-flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-100">${icon('close', 'h-4 w-4')} Tolak</button>
               <button type="button" id="approveBtn" class="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700">${icon('check', 'h-4 w-4')} ${approveLabel}</button>`
            : `<span class="rounded-xl bg-slate-50 px-3 py-2 text-xs font-medium text-slate-500">${escapeHtml(
                status === STATUS.VERIFIED
                  ? 'Data sudah terverifikasi dan masuk sistem.'
                  : status === STATUS.REJECTED
                  ? 'Pengajuan ini sudah ditolak.'
                  : `Menunggu tindakan ${status === STATUS.PENDING_TU ? 'Staf TU' : 'Dosen Pembimbing'}.`,
              )}</span>`
        }
      </div>
    </div>
  </div>`;

  const overlay = document.getElementById('modalOverlay');
  const close = () => closeModal();
  document.getElementById('modalClose').addEventListener('click', close);
  document.getElementById('modalCancel').addEventListener('click', close);
  overlay.addEventListener('mousedown', (e) => {
    if (e.target === overlay) close();
  });

  const showError = (msg) => {
    const el = document.getElementById('validationError');
    el.textContent = msg;
    el.classList.remove('hidden');
  };

  if (canAct) {
    document.getElementById('approveBtn').addEventListener('click', () => {
      const note = document.getElementById('validationNote').value.trim();
      const result = validateSubmission(a.id, note);
      if (!result.ok) {
        showError(result.message);
        return;
      }
      closeModal();
      if (typeof window.__simpresiRefresh === 'function') window.__simpresiRefresh();
      toast(result.status === STATUS.VERIFIED ? 'Prestasi terverifikasi dan masuk sistem.' : 'Diteruskan ke Dosen Pembimbing.');
    });

    document.getElementById('rejectBtn').addEventListener('click', () => {
      if (!window.confirm('Tolak pengajuan prestasi ini?')) return;
      const note = document.getElementById('validationNote').value.trim();
      const result = rejectSubmission(a.id, note);
      if (!result.ok) {
        showError(result.message);
        return;
      }
      closeModal();
      if (typeof window.__simpresiRefresh === 'function') window.__simpresiRefresh();
      toast('Pengajuan ditolak.');
    });
  }
}

export function openAddStudentModal() {
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) return;
  if (getRole() !== ROLES.STAFF_TU) {
    toast('Hanya Staf TU yang dapat menambah mahasiswa.');
    return;
  }
  const currentYear = new Date().getFullYear();

  modalRoot.innerHTML = `
  <div id="modalOverlay" class="fixed inset-0 z-[70] flex items-end justify-center bg-slate-900/50 p-0  sm:items-center sm:p-4">
    <div class="w-full max-w-lg max-h-[calc(92dvh/var(--ui-zoom,1))] overflow-y-auto overflow-x-hidden rounded-t-2xl bg-white sm:max-h-[calc(90vh/var(--ui-zoom,1))] sm:rounded-2xl" style="animation: pop .25s ease both">
      <div class="flex items-start justify-between   px-5 py-4">
        <div>
          <h2 class="font-display text-lg font-bold text-slate-900">Tambah Mahasiswa</h2>
          <p class="text-xs text-slate-500">Masukkan data mahasiswa baru ke sistem.</p>
        </div>
        <button type="button" id="modalClose" class="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600" aria-label="Tutup">
          ${icon('close', 'h-4 w-4')}
        </button>
      </div>

      <form id="studentForm" class="space-y-3.5 px-5 py-4">
        <label class="block">
          <span class="mb-1 block text-xs font-semibold text-slate-600">Nama Lengkap</span>
          <input name="name" required maxlength="80" placeholder="Nama mahasiswa"
            class="h-11 w-full rounded-xl bg-slate-100 px-3 text-sm text-slate-700  placeholder:text-slate-400   " />
        </label>
        <div class="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
          <label class="block">
            <span class="mb-1 block text-xs font-semibold text-slate-600">NIM</span>
            <input name="nim" required maxlength="20" placeholder="Contoh: 2405120419"
              class="h-11 w-full rounded-xl bg-slate-100 px-3 text-sm text-slate-700  placeholder:text-slate-400   " />
          </label>
          <label class="block">
            <span class="mb-1 block text-xs font-semibold text-slate-600">Angkatan</span>
            <input name="angkatan" type="number" min="2018" max="${currentYear + 1}" value="${currentYear}" required
              class="h-11 w-full rounded-xl bg-slate-100 px-3 text-sm text-slate-700    " />
          </label>
          <label class="block">
            <span class="mb-1 block text-xs font-semibold text-slate-600">Semester</span>
            <input name="semester" type="number" min="1" max="14" value="2" required
              class="h-11 w-full rounded-xl bg-slate-100 px-3 text-sm text-slate-700    " />
          </label>
          <label class="block">
            <span class="mb-1 block text-xs font-semibold text-slate-600">Status</span>
            <select name="status" class="h-11 w-full rounded-xl bg-slate-100 px-3 text-sm text-slate-700    ">
              <option value="Aktif">Aktif</option>
              <option value="Cuti">Cuti</option>
              <option value="Lulus">Lulus</option>
            </select>
          </label>
          <label class="block">
            <span class="mb-1 block text-xs font-semibold text-slate-600">IPK</span>
            <input name="ipk" type="number" min="0" max="4" step="0.01" value="3.50" required
              class="h-11 w-full rounded-xl bg-slate-100 px-3 text-sm text-slate-700    " />
          </label>
          <label class="block">
            <span class="mb-1 block text-xs font-semibold text-slate-600">SKS</span>
            <input name="sks" type="number" min="0" max="200" value="20" required
              class="h-11 w-full rounded-xl bg-slate-100 px-3 text-sm text-slate-700    " />
          </label>
          <label class="block">
            <span class="mb-1 block text-xs font-semibold text-slate-600">Jenis Kelamin</span>
            <select name="gender" class="h-11 w-full rounded-xl bg-slate-100 px-3 text-sm text-slate-700    ">
              <option value="L">Laki-laki</option>
              <option value="P">Perempuan</option>
            </select>
          </label>
          <label class="block">
            <span class="mb-1 block text-xs font-semibold text-slate-600">Kota Asal</span>
            <input name="city" maxlength="40" placeholder="Kota"
              class="h-11 w-full rounded-xl bg-slate-100 px-3 text-sm text-slate-700  placeholder:text-slate-400   " />
          </label>
        </div>
        <label class="block">
          <span class="mb-1 block text-xs font-semibold text-slate-600">Email</span>
          <input name="email" type="email" maxlength="80" placeholder="nama@student.univ.ac.id"
            class="h-11 w-full rounded-xl bg-slate-100 px-3 text-sm text-slate-700  placeholder:text-slate-400   " />
        </label>
        <label class="block">
          <span class="mb-1 block text-xs font-semibold text-slate-600">No. HP</span>
          <input name="phone" maxlength="20" placeholder="08xxxxxxxxxx"
            class="h-11 w-full rounded-xl bg-slate-100 px-3 text-sm text-slate-700  placeholder:text-slate-400   " />
        </label>

        <p id="formError" class="hidden rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600"></p>

        <div class="flex items-center justify-end gap-2   pt-3.5">
          <button type="button" id="modalCancel" class="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-500 transition hover:bg-slate-100">Batal</button>
          <button type="submit" class="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700">
            ${icon('check', 'h-4 w-4')} Simpan Mahasiswa
          </button>
        </div>
      </form>
    </div>
  </div>`;

  const overlay = document.getElementById('modalOverlay');
  const close = () => closeModal();
  document.getElementById('modalClose').addEventListener('click', close);
  document.getElementById('modalCancel').addEventListener('click', close);
  overlay.addEventListener('mousedown', (e) => {
    if (e.target === overlay) close();
  });

  const form = document.getElementById('studentForm');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    const errorEl = document.getElementById('formError');
    if (!data.name.trim() || !data.nim.trim()) {
      errorEl.textContent = 'Nama dan NIM wajib diisi.';
      errorEl.classList.remove('hidden');
      return;
    }
    const exists = getAllStudents().some((s) => s.nim === data.nim.trim());
    if (exists) {
      errorEl.textContent = 'NIM sudah terdaftar.';
      errorEl.classList.remove('hidden');
      return;
    }
    addStudent(data);
    closeModal();
    if (typeof window.__simpresiRefresh === 'function') window.__simpresiRefresh();
    toast('Mahasiswa berhasil ditambahkan');
  });
}

export function openProfileModal() {
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) return;
  const p = getProfile();

  modalRoot.innerHTML = `
  <div id="modalOverlay" class="fixed inset-0 z-[70] flex items-end justify-center bg-slate-900/50 p-0  sm:items-center sm:p-4">
    <div class="w-full max-w-xl max-h-[calc(92dvh/var(--ui-zoom,1))] overflow-y-auto overflow-x-hidden rounded-t-2xl bg-white sm:max-h-[calc(90vh/var(--ui-zoom,1))] sm:rounded-2xl" style="animation: pop .25s ease both">
      <div class="flex items-start justify-between   px-5 py-4">
        <div>
          <h2 class="font-display text-lg font-bold text-slate-900">Edit Profil</h2>
          <p class="text-xs text-slate-500">Perbarui informasi akun dosen/staf.</p>
        </div>
        <button type="button" id="modalClose" class="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600" aria-label="Tutup">
          ${icon('close', 'h-4 w-4')}
        </button>
      </div>

      <form id="profileForm" class="space-y-3.5 px-5 py-4">
        <div class="rounded-xl bg-slate-50 p-3">
          <p class="text-xs font-semibold text-slate-600">Banner Profil</p>
          <p class="mt-0.5 text-[11px] text-slate-400">Format JPG/PNG, maks. 2MB. Disarankan gambar lanskap lebar, sekitar 1500×300 px, agar tidak terpotong.</p>
          <div id="profileBannerPreview" class="mt-3 h-24 overflow-hidden rounded-lg bg-sky-500">
            ${p.banner ? `<img src="${escapeHtml(p.banner)}" alt="Banner profil" class="h-full w-full object-cover" />` : ''}
          </div>
          <div class="mt-2 flex flex-wrap gap-2">
            <label class="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-600   hover:bg-slate-100">
              <input id="profileBannerInput" type="file" accept="image/*" class="hidden" />
              Ganti Banner
            </label>
            <button type="button" id="removeBannerBtn" class="rounded-lg px-2 py-1.5 text-[11px] font-semibold text-rose-600 hover:bg-rose-50">Hapus Banner</button>
          </div>
        </div>

        <div class="flex items-center gap-4">
          <span id="profilePhotoPreview" class="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full bg-sky-500 text-lg font-bold text-white  ">
            ${p.photo ? `<img src="${escapeHtml(p.photo)}" alt="Foto profil" class="h-full w-full object-cover" />` : escapeHtml((p.name || 'D S').split(' ').filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase() || 'DS')}
          </span>
          <div class="min-w-0 flex-1">
            <p class="text-xs font-semibold text-slate-600">Foto Profil</p>
            <p class="mt-0.5 text-[11px] text-slate-400">Format JPG/PNG, maks. 1MB.</p>
            <div class="mt-2 flex flex-wrap gap-2">
              <label class="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-200">
                <input id="profilePhotoInput" type="file" accept="image/*" class="hidden" />
                Ganti Foto
              </label>
              <button type="button" id="removePhotoBtn" class="rounded-lg px-2 py-1.5 text-[11px] font-semibold text-rose-600 hover:bg-rose-50">Hapus</button>
            </div>
          </div>
        </div>

        <label class="block">
          <span class="mb-1 block text-xs font-semibold text-slate-600">Nama</span>
          <input name="name" required maxlength="60" value="${escapeHtml(p.name)}"
            class="h-11 w-full rounded-xl bg-slate-100 px-3 text-sm text-slate-700    " />
        </label>
        <label class="block">
          <span class="mb-1 block text-xs font-semibold text-slate-600">Jabatan / Keterangan</span>
          <input name="role" maxlength="60" value="${escapeHtml(p.role)}"
            class="h-11 w-full rounded-xl bg-slate-100 px-3 text-sm text-slate-700    " />
        </label>
        <label class="block">
          <span class="mb-1 block text-xs font-semibold text-slate-600">Email</span>
          <input name="email" type="email" maxlength="80" value="${escapeHtml(p.email)}"
            class="h-11 w-full rounded-xl bg-slate-100 px-3 text-sm text-slate-700    " />
        </label>
        <label class="block">
          <span class="mb-1 block text-xs font-semibold text-slate-600">No. HP</span>
          <input name="phone" maxlength="20" value="${escapeHtml(p.phone)}"
            class="h-11 w-full rounded-xl bg-slate-100 px-3 text-sm text-slate-700    " />
        </label>

        <label class="block">
          <span class="mb-1 block text-xs font-semibold text-slate-600">Lulusan Universitas</span>
          <input name="alma" maxlength="80" placeholder="Contoh: Universitas Diponegoro" value="${escapeHtml(p.alma || '')}"
            class="h-11 w-full rounded-xl bg-slate-100 px-3 text-sm text-slate-700    " />
        </label>

        <div class="pt-1">
          <p class="text-xs font-bold uppercase tracking-wider text-slate-400">Riwayat Pendidikan</p>
          <p class="mt-0.5 text-[11px] text-slate-400">Isi jenjang yang pernah ditempuh, kosongkan jika tidak ada.</p>
          <div class="mt-2.5 space-y-2">
            ${EDUCATION_LEVELS.map((lv) => {
              const row = (p.education || {})[lv.key] || {};
              return `<div class="grid grid-cols-[1fr_5rem] items-center gap-2 min-[480px]:grid-cols-[5.5rem_1fr_5rem]">
                <span class="col-span-2 text-xs font-semibold text-slate-600 min-[480px]:col-span-1">${lv.label}</span>
                <input name="edu_${lv.key}_school" maxlength="80" placeholder="Nama sekolah / universitas" value="${escapeHtml(row.school || '')}"
                  class="h-10 w-full rounded-lg bg-slate-100 px-3 text-sm text-slate-700   " />
                <input name="edu_${lv.key}_year" inputmode="numeric" maxlength="4" placeholder="Lulus" value="${escapeHtml(row.year || '')}"
                  class="h-10 w-full rounded-lg bg-slate-100 px-3 text-center text-sm text-slate-700   " />
              </div>`;
            }).join('')}
          </div>
        </div>

        <p id="profileError" class="hidden rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600"></p>

        <div class="flex items-center justify-end gap-2   pt-3.5">
          <button type="button" id="modalCancel" class="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-500 transition hover:bg-slate-100">Batal</button>
          <button type="submit" class="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700">
            ${icon('check', 'h-4 w-4')} Simpan Profil
          </button>
        </div>
      </form>
    </div>
  </div>`;

  const overlay = document.getElementById('modalOverlay');
  const close = () => closeModal();
  document.getElementById('modalClose').addEventListener('click', close);
  document.getElementById('modalCancel').addEventListener('click', close);
  overlay.addEventListener('mousedown', (e) => {
    if (e.target === overlay) close();
  });

  let photoData = p.photo || '';
  let bannerData = p.banner || '';
  const preview = document.getElementById('profilePhotoPreview');
  const bannerPreview = document.getElementById('profileBannerPreview');
  const errorEl = document.getElementById('profileError');
  const renderPreview = (nameVal) => {
    const initials = (nameVal || 'D S').split(' ').filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase() || 'DS';
    preview.innerHTML = photoData
      ? `<img src="${photoData}" alt="Foto profil" class="h-full w-full object-cover" />`
      : initials;
  };
  const renderBannerPreview = () => {
    bannerPreview.innerHTML = bannerData
      ? `<img src="${bannerData}" alt="Banner profil" class="h-full w-full object-cover" />`
      : '';
  };

  document.getElementById('profileBannerInput').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      errorEl.textContent = 'Ukuran banner maksimal 2MB.';
      errorEl.classList.remove('hidden');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      bannerData = String(reader.result || '');
      errorEl.classList.add('hidden');
      renderBannerPreview();
    };
    reader.readAsDataURL(file);
  });

  document.getElementById('removeBannerBtn').addEventListener('click', () => {
    bannerData = '';
    const input = document.getElementById('profileBannerInput');
    if (input) input.value = '';
    renderBannerPreview();
  });

  document.getElementById('profilePhotoInput').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024) {
      errorEl.textContent = 'Ukuran foto maksimal 1MB.';
      errorEl.classList.remove('hidden');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      photoData = String(reader.result || '');
      errorEl.classList.add('hidden');
      renderPreview(document.querySelector('#profileForm input[name="name"]').value);
    };
    reader.readAsDataURL(file);
  });

  document.getElementById('removePhotoBtn').addEventListener('click', () => {
    photoData = '';
    const input = document.getElementById('profilePhotoInput');
    if (input) input.value = '';
    renderPreview(document.querySelector('#profileForm input[name="name"]').value);
  });

  document.querySelector('#profileForm input[name="name"]').addEventListener('input', (e) => {
    if (!photoData) renderPreview(e.target.value);
  });

  document.getElementById('profileForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target).entries());
    updateProfile({
      name: data.name.trim() || 'Dosen & Staf',
      role: data.role.trim() || 'Akses Akademik · SI',
      email: data.email.trim(),
      phone: data.phone.trim(),
      photo: photoData,
      banner: bannerData,
      alma: (data.alma || '').trim(),
      education: Object.fromEntries(
        EDUCATION_LEVELS.map((lv) => [
          lv.key,
          {
            school: (data[`edu_${lv.key}_school`] || '').trim(),
            year: (data[`edu_${lv.key}_year`] || '').replace(/\D/g, '').slice(0, 4),
          },
        ]),
      ),
    });
    closeModal();
    if (typeof window.__simpresiRefresh === 'function') window.__simpresiRefresh();
    toast('Profil berhasil diperbarui');
  });
}


export function openLoginModal() {
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) return;

  const demoTones = {
    [ROLES.MAHASISWA]: 'bg-teal-50 text-teal-700 hover:bg-teal-100',
    [ROLES.STAFF_TU]: 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100',
    [ROLES.DOSEN]: 'bg-violet-50 text-violet-700 hover:bg-violet-100',
    [ROLES.KAPRODI]: 'bg-amber-50 text-amber-700 hover:bg-amber-100',
  };

  modalRoot.innerHTML = `
  <div id="modalOverlay" class="fixed inset-0 z-[70] flex items-end justify-center bg-slate-900/50 p-0  sm:items-center sm:p-4">
    <div class="w-full max-w-md max-h-[calc(94dvh/var(--ui-zoom,1))] overflow-y-auto overflow-x-hidden rounded-t-3xl bg-white  sm:rounded-3xl" style="animation: pop .25s ease both">
      <div class="hero-bg relative overflow-hidden px-6 pb-7 pt-6 text-white">
        <span class="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/10"></span>
        <button type="button" id="modalClose" class="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-lg text-white/80 transition hover:bg-white/15 hover:text-white" aria-label="Tutup">
          ${icon('close', 'h-4 w-4')}
        </button>
        <span class="relative grid h-12 w-12 place-items-center rounded-2xl bg-white/20   ">
          ${icon('user', 'h-6 w-6')}
        </span>
        <h2 class="relative mt-4 font-display text-2xl font-extrabold">Selamat datang</h2>
        <p class="relative mt-1 text-sm text-white/80">Masuk untuk mengakses data mahasiswa, prestasi, dan laporan SIMPRESI.</p>
      </div>

      <form id="loginForm" class="space-y-4 px-6 pb-2 pt-6">
        <label class="block">
          <span class="mb-1.5 block text-xs font-bold text-slate-600">Username</span>
          <span class="relative block">
            <span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">${icon('user', 'h-4 w-4')}</span>
            <input name="username" required autocomplete="username" placeholder="Masukkan username"
              class="h-12 w-full rounded-xl bg-slate-50 pl-10 pr-3 text-sm text-slate-800    transition placeholder:text-slate-400 focus:bg-white  " />
          </span>
        </label>
        <label class="block">
          <span class="mb-1.5 block text-xs font-bold text-slate-600">Password</span>
          <span class="relative block">
            <span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">${icon('lock', 'h-4 w-4')}</span>
            <input name="password" type="password" required autocomplete="current-password" placeholder="Masukkan password"
              class="h-12 w-full rounded-xl bg-slate-50 pl-10 pr-11 text-sm text-slate-800    transition placeholder:text-slate-400 focus:bg-white  " />
            <button type="button" id="togglePass" aria-label="Tampilkan password" class="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600">${icon('eye', 'h-4 w-4')}</button>
          </span>
        </label>
        <p id="formError" class="hidden rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-600"></p>

        <button type="submit" class="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 text-sm font-bold text-white   transition hover:-translate-y-0.5 hover:bg-indigo-700 active:translate-y-0">
          Masuk ${icon('arrowRight', 'h-4 w-4')}
        </button>
      </form>

      <div class="px-6 pb-6 pt-4">
        <p class="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">Akun demo · klik untuk mengisi</p>
        <div class="mt-2 grid grid-cols-2 gap-2">
          ${DEMO_USERS.map(
            (u) => `<button type="button" data-demo="${escapeHtml(u.username)}" data-demo-pass="${escapeHtml(u.password)}"
              class="rounded-xl px-3 py-2 text-left text-xs font-bold transition ${demoTones[u.role] ?? 'bg-slate-100 text-slate-700 hover:bg-slate-200'}">
              ${escapeHtml(ROLE_LABELS[u.role] ?? u.role)}
              <span class="block truncate text-[10px] font-medium opacity-70">${escapeHtml(u.username)}</span>
            </button>`,
          ).join('')}
        </div>
        <p class="mt-3 text-[11px] leading-relaxed text-slate-400">Belum punya akun? Akun dibuat oleh Staf TU program studi.</p>
      </div>
    </div>
  </div>`;

  const overlay = document.getElementById('modalOverlay');
  const form = document.getElementById('loginForm');
  const close = () => closeModal();
  document.getElementById('modalClose').addEventListener('click', close);
  overlay.addEventListener('mousedown', (e) => {
    if (e.target === overlay) close();
  });
  form.elements.username.focus();

  const passInput = form.elements.password;
  document.getElementById('togglePass').addEventListener('click', (e) => {
    const show = passInput.type === 'password';
    passInput.type = show ? 'text' : 'password';
    e.currentTarget.innerHTML = icon(show ? 'eyeOff' : 'eye', 'h-4 w-4');
  });

  modalRoot.querySelectorAll('[data-demo]').forEach((btn) =>
    btn.addEventListener('click', () => {
      form.elements.username.value = btn.dataset.demo;
      passInput.value = btn.dataset.demoPass;
      document.getElementById('formError').classList.add('hidden');
      form.elements.username.focus();
    }),
  );

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target).entries());
    const result = login(data.username, data.password);
    const errorEl = document.getElementById('formError');
    if (!result.ok) {
      errorEl.textContent = result.message;
      errorEl.classList.remove('hidden');
      return;
    }
    closeModal();
    if (typeof window.__simpresiRefresh === 'function') window.__simpresiRefresh();
    toast('Berhasil masuk');
  });
}

export function closeModal() {
  const modalRoot = document.getElementById('modal-root');
  if (modalRoot) modalRoot.innerHTML = '';
}

// ---------------------------------------------------------------------------
// Ekstraksi CSV
// ---------------------------------------------------------------------------
function downloadCSV(filename, rows) {
  const csv = rows
    .map((row) =>
      row
        .map((cell) => {
          const value = String(cell ?? '');
          return `"${value.replaceAll('"', '""')}"`;
        })
        .join(','),
    )
    .join('\r\n');
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  toast(`Berhasil mengunduh ${filename}`);
}

export function exportAchievementsCSV() {
  const rows = [['Judul', 'Mahasiswa', 'NIM', 'Kategori', 'Bidang', 'Tingkat', 'Peringkat', 'Tahun', 'Penyelenggara']];
  getAchievementsDetailed().forEach((a) => {
    rows.push([a.title, a.studentName, a.nim, a.category, a.field, a.level, a.rank, a.year, a.organizer]);
  });
  downloadCSV('prestasi-mahasiswa-si.csv', rows);
}

export function exportStudentsCSV() {
  const rows = [
    [
      'Nama',
      'NIM',
      'Angkatan',
      'Semester',
      'Status',
      'IPK',
      'SKS',
      'Skor Akademik',
      'Skor Non-Akademik',
      'Skor Kinerja',
      'Total Prestasi',
    ],
  ];
  getAllStudents().forEach((s) => {
    rows.push([
      s.name,
      s.nim,
      s.angkatan,
      s.semester,
      s.status,
      s.ipk.toFixed(2),
      s.sks,
      s.metrics.academicScore,
      s.metrics.nonAcademicScore,
      s.metrics.overallScore,
      s.metrics.totalAchievements,
    ]);
  });
  downloadCSV('kinerja-mahasiswa-si.csv', rows);
}

// ---------------------------------------------------------------------------
// Aksi global (delegasi event, dipasang sekali)
// ---------------------------------------------------------------------------
export function setupGlobalActions(onRefresh) {
  window.__simpresiRefresh = onRefresh;

  document.addEventListener('click', (e) => {
    const addBtn = e.target.closest('[data-action="add-achievement"]');
    if (addBtn) {
      e.preventDefault();
      openAddModal(addBtn.dataset.student || '');
      return;
    }

    const addStudentBtn = e.target.closest('[data-action="add-student"]');
    if (addStudentBtn) {
      e.preventDefault();
      openAddStudentModal();
      return;
    }

    if (e.target.closest('[data-action="edit-profile"]')) {
      e.preventDefault();
      openProfileModal();
      return;
    }

    if (e.target.closest('[data-action="login"]')) {
      e.preventDefault();
      openLoginModal();
      return;
    }

    if (e.target.closest('[data-action="logout"]')) {
      e.preventDefault();
      logout();
      onRefresh?.();
      toast('Anda telah keluar');
      return;
    }

    if (e.target.closest('[data-action="print"]')) {
      window.print();
      return;
    }

    if (e.target.closest('[data-action="export-achievements"]')) {
      exportAchievementsCSV();
      return;
    }

    if (e.target.closest('[data-action="export-students"]')) {
      exportStudentsCSV();
      return;
    }

    const detailBtn = e.target.closest('[data-detail-ach]');
    if (detailBtn) {
      e.preventDefault();
      location.hash = `#/prestasi/${encodeURIComponent(detailBtn.dataset.detailAch)}`;
      return;
    }

    const delBtn = e.target.closest('[data-delete-ach]');
    if (delBtn) {
      if (window.confirm('Hapus prestasi ini dari data?')) {
        removeCustomAchievement(delBtn.dataset.deleteAch);
        onRefresh?.();
        toast('Prestasi berhasil dihapus');
      }
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
}


