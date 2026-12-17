import { getAllUsers, getAllStudents, createAccount, removeAccount, getRole, ROLES, ROLE_LABELS } from '../store';
import { escapeHtml, toast } from '../ui';
import { icon } from '../icons';
import { emptyState, sectionTitle } from '../shared';

export function pageAkun() {
  const page = document.getElementById('page');

  if (getRole() !== ROLES.STAFF_TU) {
    page.innerHTML = emptyState('Akses terbatas', 'Halaman kelola akun hanya untuk Staf TU.');
    return;
  }

  const users = getAllUsers().sort((a, b) => a.name.localeCompare(b.name));
  const students = getAllStudents().sort((a, b) => a.name.localeCompare(b.name));
  const studentById = new Map(students.map((s) => [s.id, s]));

  page.innerHTML = `
  <div class="space-y-4">
    <section class="card p-5">
      <div class="flex flex-col gap-2 @xl:flex-row @xl:items-center @xl:justify-between">
        <div>
          <h2 class="font-display text-xl font-extrabold text-slate-900">Kelola Akun Pengguna</h2>
          <p class="mt-1 max-w-2xl text-sm text-slate-500">Buatkan akun untuk mahasiswa, dosen, staf TU, atau kaprodi. Bagikan username dan password kepada pemilik akun.</p>
        </div>
        <span class="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700">
          ${icon('users', 'h-3.5 w-3.5')} ${users.length} akun
        </span>
      </div>
    </section>

    <section class="card p-5">
      ${sectionTitle('Buat Akun Baru', 'Akun mahasiswa wajib ditautkan ke data mahasiswa agar bisa mengajukan prestasi.')}
      <form id="accountForm" class="mt-4 grid grid-cols-1 gap-3 @xl:grid-cols-2">
        <label class="block">
          <span class="mb-1 block text-xs font-semibold text-slate-600">Nama Lengkap</span>
          <input name="name" required maxlength="60" placeholder="Nama pengguna"
            class="h-11 w-full rounded-xl bg-slate-100 px-3 text-sm text-slate-700  placeholder:text-slate-400   " />
        </label>
        <label class="block">
          <span class="mb-1 block text-xs font-semibold text-slate-600">Username</span>
          <input name="username" required minlength="3" maxlength="30" autocomplete="off" placeholder="Username untuk login"
            class="h-11 w-full rounded-xl bg-slate-100 px-3 text-sm text-slate-700  placeholder:text-slate-400   " />
        </label>
        <label class="block">
          <span class="mb-1 block text-xs font-semibold text-slate-600">Password</span>
          <input name="password" type="password" required minlength="6" autocomplete="new-password" placeholder="Minimal 6 karakter"
            class="h-11 w-full rounded-xl bg-slate-100 px-3 text-sm text-slate-700  placeholder:text-slate-400   " />
        </label>
        <label class="block">
          <span class="mb-1 block text-xs font-semibold text-slate-600">Konfirmasi Password</span>
          <input name="confirm" type="password" required minlength="6" autocomplete="new-password" placeholder="Ulangi password"
            class="h-11 w-full rounded-xl bg-slate-100 px-3 text-sm text-slate-700  placeholder:text-slate-400   " />
        </label>
        <label class="block">
          <span class="mb-1 block text-xs font-semibold text-slate-600">Peran (Role)</span>
          <select name="role" class="h-11 w-full rounded-xl bg-slate-100 px-3 text-sm text-slate-700    ">
            ${Object.entries(ROLE_LABELS)
              .map(([value, label]) => `<option value="${value}">${label}</option>`)
              .join('')}
          </select>
        </label>
        <label id="accountStudentField" class="hidden">
          <span class="mb-1 block text-xs font-semibold text-slate-600">Tautkan ke Mahasiswa</span>
          <select name="studentId" class="h-11 w-full rounded-xl bg-slate-100 px-3 text-sm text-slate-700    ">
            <option value="">Pilih mahasiswa</option>
            ${students.map((s) => `<option value="${s.id}">${escapeHtml(s.name)} - ${escapeHtml(s.nim)}</option>`).join('')}
          </select>
        </label>
        <p id="accountError" class="hidden rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600 @xl:col-span-2"></p>
        <div class="@xl:col-span-2">
          <button type="submit" class="inline-flex h-11 items-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white transition hover:bg-indigo-700">
            ${icon('plus', 'h-4 w-4')} Buat Akun
          </button>
        </div>
      </form>
    </section>

    <section class="card p-5">
      ${sectionTitle('Daftar Akun', 'Akun bawaan sistem tidak dapat dihapus.')}
      <div class="mt-4 overflow-hidden rounded-xl  ">
        <ul class=" ">
          ${users
            .map((u) => {
              const linked = u.studentId ? studentById.get(u.studentId) : null;
              return `<li class="flex flex-col gap-2 px-4 py-3 @xl:flex-row @xl:items-center">
                <div class="flex min-w-0 flex-1 items-center gap-3">
                  <span class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sky-500 text-xs font-bold text-white">${escapeHtml(
                    (u.name || '?').slice(0, 1).toUpperCase(),
                  )}</span>
                  <div class="min-w-0">
                    <p class="truncate text-sm font-semibold text-slate-800">${escapeHtml(u.name)}</p>
                    <p class="truncate text-[11px] text-slate-400">@${escapeHtml(u.username)}${linked ? ` &middot; ${escapeHtml(linked.name)} (${escapeHtml(linked.nim)})` : ''}</p>
                  </div>
                </div>
                <div class="flex shrink-0 items-center gap-2">
                  <span class="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">${escapeHtml(ROLE_LABELS[u.role] || u.role)}</span>
                  ${
                    u.custom
                      ? `<button type="button" data-remove-account="${escapeHtml(u.username)}" class="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1.5 text-[11px] font-semibold text-rose-600 transition hover:bg-rose-100">${icon('close', 'h-3.5 w-3.5')} Hapus</button>`
                      : `<span class="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-600">Bawaan</span>`
                  }
                </div>
              </li>`;
            })
            .join('')}
        </ul>
      </div>
    </section>
  </div>`;

  const form = document.getElementById('accountForm');
  const errorEl = document.getElementById('accountError');
  const roleField = form.querySelector('select[name="role"]');
  const studentField = document.getElementById('accountStudentField');
  const syncRole = () => studentField.classList.toggle('hidden', roleField.value !== ROLES.MAHASISWA);
  roleField.addEventListener('change', syncRole);
  syncRole();

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    if (data.password !== data.confirm) {
      errorEl.textContent = 'Konfirmasi password tidak sama.';
      errorEl.classList.remove('hidden');
      return;
    }
    const result = createAccount(data);
    if (!result.ok) {
      errorEl.textContent = result.message;
      errorEl.classList.remove('hidden');
      return;
    }
    toast('Akun berhasil dibuat.');
    if (typeof window.__simpresiRefresh === 'function') window.__simpresiRefresh();
  });

  page.querySelectorAll('[data-remove-account]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!window.confirm(`Hapus akun @${btn.dataset.removeAccount}?`)) return;
      const result = removeAccount(btn.dataset.removeAccount);
      if (!result.ok) {
        toast(result.message);
        return;
      }
      toast('Akun dihapus.');
      if (typeof window.__simpresiRefresh === 'function') window.__simpresiRefresh();
    });
  });
}
