import { STUDENTS, ACHIEVEMENTS, LEVELS, buildAcademic, buildAchievementDetail } from './data';
import { computeMetrics, levelIndex } from './scoring';

const STORAGE_KEY = 'simpresi.customAchievements.v1';
const STUDENTS_KEY = 'simpresi.customStudents.v1';
const PROFILE_KEY = 'simpresi.profile.v1';
const AUTH_KEY = 'simpresi.auth.v1';
const USERS_KEY = 'simpresi.users.v1';

// ---------------------------------------------------------------------------
// Peran (role) pengguna & alur validasi prestasi
//   mahasiswa  : menginput/mengajukan prestasi
//   staff_tu   : validasi tahap 1, meneruskan ke dosen pembimbing
//   dosen      : validasi tahap 2, data masuk sistem (terverifikasi)
//   kaprodi    : hanya melihat data final (read-only)
// ---------------------------------------------------------------------------
export const ROLES = {
  MAHASISWA: 'mahasiswa',
  STAFF_TU: 'staff_tu',
  DOSEN: 'dosen',
  KAPRODI: 'kaprodi',
};

export const ROLE_LABELS = {
  mahasiswa: 'Mahasiswa',
  staff_tu: 'Staf TU',
  dosen: 'Dosen Pembimbing',
  kaprodi: 'Ketua Program Studi',
};

export const STATUS = {
  PENDING_TU: 'pending_tu',
  PENDING_DOSEN: 'pending_dosen',
  VERIFIED: 'verified',
  REJECTED: 'rejected',
};

export const STATUS_LABELS = {
  pending_tu: 'Menunggu Validasi Staff TU',
  pending_dosen: 'Menunggu Validasi Dosen Pembimbing',
  verified: 'Terverifikasi',
  rejected: 'Ditolak',
};

export function normalizeRole(role) {
  const value = String(role || '').toLowerCase();
  if (Object.values(ROLES).includes(value)) return value;
  // Akun lama (tanpa role) dianggap Staf TU / akses akademik.
  return ROLES.STAFF_TU;
}

export function achievementStatus(a) {
  const status = a && a.status ? String(a.status) : STATUS.VERIFIED;
  return STATUS_LABELS[status] ? status : STATUS.VERIFIED;
}

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : fallback;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage bisa penuh / diblokir */
  }
}

function loadCustom() {
  const parsed = loadJSON(STORAGE_KEY, []);
  return Array.isArray(parsed) ? parsed : [];
}

let customAchievements = loadCustom();

function persist() {
  saveJSON(STORAGE_KEY, customAchievements);
}

function loadCustomStudents() {
  const parsed = loadJSON(STUDENTS_KEY, []);
  return Array.isArray(parsed) ? parsed : [];
}

let customStudents = loadCustomStudents().map((st) => ({
  ...st,
  academic: buildAcademic(Number(st.ipk), Number(st.semester)),
}));

function persistStudents() {
  saveJSON(STUDENTS_KEY, customStudents);
}

const DEFAULT_PROFILE = {
  name: 'Pengguna SIMPRESI',
  role: 'Akses Akademik · SI',
  email: 'dosen.si@univ.ac.id',
  phone: '',
  photo: '',
  banner: '',
  alma: '',
  education: {},
};

// Jenjang pendidikan dari SD sampai S3
export const EDUCATION_LEVELS = [
  { key: 'SD', label: 'SD / MI' },
  { key: 'SMP', label: 'SMP / MTs' },
  { key: 'SMA', label: 'SMA / SMK / MA' },
  { key: 'S1', label: 'S1' },
  { key: 'S2', label: 'S2' },
  { key: 'S3', label: 'S3' },
];

export function getProfile() {
  const stored = loadJSON(PROFILE_KEY, null);
  return { ...DEFAULT_PROFILE, ...(stored && typeof stored === 'object' ? stored : {}) };
}

export function updateProfile(patch) {
  const next = { ...getProfile(), ...patch };
  saveJSON(PROFILE_KEY, next);
  return next;
}

export function profileInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase() || 'DS';
}

function loadUsers() {
  const parsed = loadJSON(USERS_KEY, []);
  return Array.isArray(parsed) ? parsed : [];
}

function saveUsers(users) {
  saveJSON(USERS_KEY, users);
}

// Akun demo untuk setiap peran (password mudah diingat).
export const DEMO_USERS = [
  { id: 'u-mhs', name: 'Aulia Rahmawati', username: 'mahasiswa', password: 'mahasiswa123', role: ROLES.MAHASISWA, studentId: 's1' },
  { id: 'u-tu', name: 'Sari Wulandari', username: 'stafftu', password: 'stafftu123', role: ROLES.STAFF_TU },
  { id: 'u-dosen', name: 'Dr. Budi Santoso', username: 'dosen', password: 'dosen123', role: ROLES.DOSEN },
  { id: 'u-kaprodi', name: 'Prof. Andi Wijaya', username: 'kaprodi', password: 'kaprodi123', role: ROLES.KAPRODI },
];

function ensureDefaultUsers() {
  const users = loadUsers();
  let changed = false;
  for (const demo of DEMO_USERS) {
    if (!users.some((u) => String(u.username).toLowerCase() === demo.username)) {
      users.push({ ...demo });
      changed = true;
    }
  }
  // Akun lama "admin" tetap tersedia sebagai Staf TU.
  if (!users.some((u) => String(u.username).toLowerCase() === 'admin')) {
    users.push({ id: 'u-admin', name: 'Staf Akademik', username: 'admin', password: 'admin123', role: ROLES.STAFF_TU });
    changed = true;
  }
  if (changed) saveUsers(users);
  return users;
}

export function getCurrentUser() {
  const raw = localStorage.getItem(AUTH_KEY);
  if (!raw) return null;
  const users = ensureDefaultUsers();
  const key = raw === '1' ? 'admin' : String(raw);
  const found = users.find((u) => u.username.toLowerCase() === key.toLowerCase()) || null;
  return found ? { ...found, role: normalizeRole(found.role) } : null;
}

export function isLoggedIn() {
  return Boolean(localStorage.getItem(AUTH_KEY));
}

export function getRole() {
  return normalizeRole(getCurrentUser()?.role);
}

export function hasRole(...roles) {
  return roles.includes(getRole());
}

export function isMahasiswa() {
  return getRole() === ROLES.MAHASISWA;
}

export function isReadOnlyRole() {
  return getRole() === ROLES.KAPRODI;
}

export function getCurrentStudent() {
  const user = getCurrentUser();
  if (!user) return null;
  if (user.studentId) {
    const byId = getAllStudents().find((s) => s.id === user.studentId);
    if (byId) return byId;
  }
  // fallback: cocokkan berdasarkan nama
  return getAllStudents().find((s) => s.name.toLowerCase() === String(user.name).toLowerCase()) || null;
}

export function login(username, password) {
  const users = ensureDefaultUsers();
  const u = String(username || '').trim();
  const p = String(password || '');
  const found = users.find((x) => x.username.toLowerCase() === u.toLowerCase() && x.password === p);
  if (found) {
    const role = normalizeRole(found.role);
    localStorage.setItem(AUTH_KEY, found.username);
    updateProfile({ name: found.name, role: ROLE_LABELS[role] });
    return { ok: true, user: { ...found, role } };
  }
  return { ok: false, message: 'Username atau password salah.' };
}

export function logout() {
  localStorage.removeItem(AUTH_KEY);
}

// Daftar akun (tanpa password) untuk halaman Kelola Akun Staf TU.
export function getAllUsers() {
  return ensureDefaultUsers().map(({ password, ...rest }) => ({
    ...rest,
    role: normalizeRole(rest.role),
  }));
}

// Staf TU membuat akun untuk pengguna. Tidak otomatis login sebagai pengguna baru.
export function createAccount({ name, username, password, role, studentId }) {
  const users = ensureDefaultUsers();
  const cleanName = String(name || '').trim();
  const cleanUsername = String(username || '').trim();
  const cleanPassword = String(password || '');
  const cleanRole = normalizeRole(role);

  if (!cleanName) return { ok: false, message: 'Nama wajib diisi.' };
  if (cleanUsername.length < 3) return { ok: false, message: 'Username minimal 3 karakter.' };
  if (!/^[a-zA-Z0-9._-]+$/.test(cleanUsername))
    return { ok: false, message: 'Username hanya boleh huruf, angka, titik, _ atau -.' };
  if (cleanPassword.length < 6) return { ok: false, message: 'Password minimal 6 karakter.' };
  if (users.some((u) => String(u.username).toLowerCase() === cleanUsername.toLowerCase())) {
    return { ok: false, message: 'Username sudah digunakan.' };
  }

  let cleanStudentId = '';
  if (cleanRole === ROLES.MAHASISWA) {
    const student = getAllStudents().find((s) => s.id === studentId);
    if (!student) return { ok: false, message: 'Pilih mahasiswa yang ingin ditautkan ke akun.' };
    cleanStudentId = student.id;
  }

  const user = {
    id: `ua${Date.now()}`,
    name: cleanName,
    username: cleanUsername,
    password: cleanPassword,
    role: cleanRole,
    studentId: cleanStudentId || undefined,
    custom: true,
  };
  users.push(user);
  saveUsers(users);
  return { ok: true, user };
}

export function removeAccount(username) {
  const users = ensureDefaultUsers();
  const target = users.find((u) => String(u.username).toLowerCase() === String(username).toLowerCase());
  if (!target) return { ok: false, message: 'Akun tidak ditemukan.' };
  if (!target.custom) return { ok: false, message: 'Akun bawaan tidak dapat dihapus.' };
  saveUsers(users.filter((u) => String(u.username).toLowerCase() !== String(target.username).toLowerCase()));
  return { ok: true };
}

export function addStudent(payload) {
  const student = {
    id: `cs${Date.now()}`,
    nim: String(payload.nim).trim(),
    name: String(payload.name).trim(),
    angkatan: Number(payload.angkatan),
    semester: Number(payload.semester),
    status: payload.status || 'Aktif',
    ipk: Number(payload.ipk),
    sks: Number(payload.sks),
    gender: payload.gender || 'L',
    city: String(payload.city || '-').trim() || '-',
    email: String(payload.email || '').trim() || '-',
    phone: String(payload.phone || '').trim() || '-',
    skills: [],
    organizations: [],
    prodi: 'Sistem Informasi',
    academic: buildAcademic(Number(payload.ipk), Number(payload.semester)),
    custom: true,
  };
  customStudents = [student, ...customStudents];
  persistStudents();
  return student;
}

export function removeCustomStudent(id) {
  customStudents = customStudents.filter((s) => s.id !== id);
  customAchievements = customAchievements.filter((a) => a.studentId !== id);
  persistStudents();
  persist();
}

// Hanya prestasi yang sudah lolos validasi dosen (terverifikasi) yang masuk sistem,
// sehingga dihitung pada skor, statistik, dan data final kaprodi.
export function getAllAchievements() {
  const verifiedCustom = customAchievements.filter((a) => achievementStatus(a) === STATUS.VERIFIED);
  return [...verifiedCustom, ...ACHIEVEMENTS];
}

// Seluruh pengajuan (termasuk yang masih menunggu / ditolak) untuk halaman validasi.
export function getAllSubmissions() {
  const students = getAllStudents();
  const byId = new Map(students.map((s) => [s.id, s]));
  return customAchievements
    .map((a) => {
      const student = byId.get(a.studentId);
      return {
        ...a,
        ...buildAchievementDetail(a),
        status: achievementStatus(a),
        studentName: student?.name ?? 'Tidak diketahui',
        nim: student?.nim ?? '-',
        angkatan: student?.angkatan ?? '-',
      };
    })
    .sort((a, b) => new Date(b.submittedAt || 0) - new Date(a.submittedAt || 0));
}

export function getSubmissionCounts() {
  const items = customAchievements.map((a) => achievementStatus(a));
  return {
    pendingTU: items.filter((s) => s === STATUS.PENDING_TU).length,
    pendingDosen: items.filter((s) => s === STATUS.PENDING_DOSEN).length,
    verified: items.filter((s) => s === STATUS.VERIFIED).length,
    rejected: items.filter((s) => s === STATUS.REJECTED).length,
    total: items.length,
  };
}

export function getAllStudents() {
  const all = getAllAchievements();
  const grouped = new Map();
  for (const a of all) {
    if (!grouped.has(a.studentId)) grouped.set(a.studentId, []);
    grouped.get(a.studentId).push(a);
  }

  const base = [...customStudents, ...STUDENTS];
  const enriched = base.map((student) => {
    const achievements = grouped.get(student.id) ?? [];
    const metrics = computeMetrics(student.ipk, achievements);
    return { ...student, achievements, metrics };
  });

  const ranked = [...enriched].sort((a, b) => b.metrics.overallScore - a.metrics.overallScore);
  ranked.forEach((student, i) => {
    const target = enriched.find((s) => s.id === student.id);
    target.rank = i + 1;
  });

  return enriched;
}

export function getStudentByNim(nim) {
  return getAllStudents().find((s) => s.nim === nim) ?? null;
}

export function getStudentById(id) {
  return getAllStudents().find((s) => s.id === id) ?? null;
}

export function getAchievementsDetailed() {
  const students = getAllStudents();
  const byId = new Map(students.map((s) => [s.id, s]));
  return getAllAchievements()
    .map((a) => {
      const student = byId.get(a.studentId);
      return {
        ...a,
        ...buildAchievementDetail(a),
        status: achievementStatus(a),
        studentName: student?.name ?? 'Tidak diketahui',
        nim: student?.nim ?? '-',
        angkatan: student?.angkatan ?? '-',
      };
    })
    .sort((a, b) => b.year - a.year || levelIndex(a.level) - levelIndex(b.level));
}

// Pengajuan baru selalu masuk antrian validasi Staf TU terlebih dahulu.
export function addAchievement(payload) {
  const user = getCurrentUser();
  const now = new Date().toISOString();
  const achievement = {
    id: `c${Date.now()}`,
    ...payload,
    year: Number(payload.year),
    status: STATUS.PENDING_TU,
    submittedBy: user?.username || '',
    submittedByName: user?.name || '',
    submittedAt: now,
    history: [
      {
        stage: 'pengajuan',
        action: 'submitted',
        by: user?.name || '',
        role: getRole(),
        at: now,
        note: '',
      },
    ],
    custom: true,
  };
  customAchievements = [achievement, ...customAchievements];
  persist();
  return achievement;
}

// Validasi: pending_tu -> pending_dosen (Staf TU) -> verified (Dosen).
export function validateSubmission(id, note = '') {
  const idx = customAchievements.findIndex((a) => a.id === id);
  if (idx === -1) return { ok: false, message: 'Pengajuan tidak ditemukan.' };

  const item = customAchievements[idx];
  const status = achievementStatus(item);
  const role = getRole();
  const user = getCurrentUser();
  const now = new Date().toISOString();
  const history = Array.isArray(item.history) ? [...item.history] : [];

  if (status === STATUS.PENDING_TU) {
    if (role !== ROLES.STAFF_TU) {
      return { ok: false, message: 'Hanya Staf TU yang dapat memvalidasi tahap ini.' };
    }
    item.status = STATUS.PENDING_DOSEN;
    history.push({ stage: 'staff_tu', action: 'approved', by: user?.name || '', role, at: now, note });
  } else if (status === STATUS.PENDING_DOSEN) {
    if (role !== ROLES.DOSEN) {
      return { ok: false, message: 'Hanya Dosen Pembimbing yang dapat memvalidasi tahap ini.' };
    }
    item.status = STATUS.VERIFIED;
    item.verifiedAt = now;
    history.push({ stage: 'dosen', action: 'approved', by: user?.name || '', role, at: now, note });
  } else {
    return { ok: false, message: 'Pengajuan ini tidak berada pada tahap yang dapat divalidasi.' };
  }

  item.history = history;
  item.updatedAt = now;
  customAchievements[idx] = item;
  persist();
  return { ok: true, status: item.status };
}

export function rejectSubmission(id, note = '') {
  const idx = customAchievements.findIndex((a) => a.id === id);
  if (idx === -1) return { ok: false, message: 'Pengajuan tidak ditemukan.' };

  const item = customAchievements[idx];
  const status = achievementStatus(item);
  const role = getRole();
  const user = getCurrentUser();
  const now = new Date().toISOString();
  const history = Array.isArray(item.history) ? [...item.history] : [];

  if (status === STATUS.PENDING_TU && role !== ROLES.STAFF_TU) {
    return { ok: false, message: 'Hanya Staf TU yang dapat menolak tahap ini.' };
  }
  if (status === STATUS.PENDING_DOSEN && role !== ROLES.DOSEN) {
    return { ok: false, message: 'Hanya Dosen Pembimbing yang dapat menolak tahap ini.' };
  }
  if (status === STATUS.VERIFIED || status === STATUS.REJECTED) {
    return { ok: false, message: 'Pengajuan ini tidak dapat ditolak lagi.' };
  }

  item.status = STATUS.REJECTED;
  item.rejectedAt = now;
  item.rejectNote = note;
  history.push({ stage: status === STATUS.PENDING_TU ? 'staff_tu' : 'dosen', action: 'rejected', by: user?.name || '', role, at: now, note });
  item.history = history;
  item.updatedAt = now;
  customAchievements[idx] = item;
  persist();
  return { ok: true };
}

export function removeCustomAchievement(id) {
  customAchievements = customAchievements.filter((a) => a.id !== id);
  persist();
}

export function getProgramStats() {
  const students = getAllStudents();
  const achievements = getAllAchievements();

  const totalStudents = students.length;
  const outstanding = students.filter((s) => s.metrics.isOutstanding).length;
  const avgIpk =
    students.reduce((sum, s) => sum + s.ipk, 0) / (totalStudents || 1);
  const totalAchievements = achievements.length;

  const byLevel = LEVELS.map((level) => ({
    level,
    count: achievements.filter((a) => a.level === level).length,
  }));

  const byCategory = ['Akademik', 'Non-Akademik'].map((category) => ({
    category,
    count: achievements.filter((a) => a.category === category).length,
  }));

  const angkatanList = [...new Set(students.map((s) => s.angkatan))].sort();
  const byAngkatan = angkatanList.map((angkatan) => {
    const group = students.filter((s) => s.angkatan === angkatan);
    const count = group.reduce((sum, s) => sum + s.metrics.totalAchievements, 0);
    const ipk = group.reduce((sum, s) => sum + s.ipk, 0) / (group.length || 1);
    return { angkatan, count, ipk: Number(ipk.toFixed(2)), students: group.length };
  });

  const byField = [...new Set(achievements.map((a) => a.field))]
    .map((field) => ({
      field,
      count: achievements.filter((a) => a.field === field).length,
    }))
    .sort((a, b) => b.count - a.count);

  const years = [...new Set(achievements.map((a) => a.year))].sort();
  const byYear = years.map((year) => ({
    year,
    count: achievements.filter((a) => a.year === year).length,
  }));

  return {
    totalStudents,
    outstanding,
    avgIpk: Number(avgIpk.toFixed(2)),
    totalAchievements,
    byLevel,
    byCategory,
    byAngkatan,
    byField,
    byYear,
    nationalPlus: achievements.filter(
      (a) => a.level === 'Nasional' || a.level === 'Internasional',
    ).length,
  };
}

