import { STUDENTS, ACHIEVEMENTS, LEVELS, buildAcademic, buildAchievementDetail } from './data';
import { computeMetrics, levelIndex } from './scoring';

const STORAGE_KEY = 'simpresi.customAchievements.v1';
const STUDENTS_KEY = 'simpresi.customStudents.v1';
const PROFILE_KEY = 'simpresi.profile.v1';
const AUTH_KEY = 'simpresi.auth.v1';
const USERS_KEY = 'simpresi.users.v1';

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
  name: 'Dosen & Staf',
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

function ensureDefaultUsers() {
  const users = loadUsers();
  if (!users.length) {
    users.push({
      id: 'u1',
      name: 'Dosen & Staf',
      username: 'admin',
      password: 'admin123',
      role: 'Akses Akademik • SI',
    });
    saveUsers(users);
  }
  return users;
}

export function getCurrentUser() {
  const raw = localStorage.getItem(AUTH_KEY);
  if (!raw) return null;
  const users = ensureDefaultUsers();
  if (raw === '1') return users[0] || null;
  return users.find((u) => u.username.toLowerCase() === String(raw).toLowerCase()) || null;
}

export function isLoggedIn() {
  return Boolean(localStorage.getItem(AUTH_KEY));
}

export function login(username, password) {
  const users = ensureDefaultUsers();
  const u = String(username || '').trim();
  const p = String(password || '');
  const found = users.find((x) => x.username.toLowerCase() === u.toLowerCase() && x.password === p);
  if (found) {
    localStorage.setItem(AUTH_KEY, found.username);
    updateProfile({ name: found.name, role: found.role || 'Akses Akademik • SI' });
    return { ok: true, user: found };
  }
  return { ok: false, message: 'Username atau password salah.' };
}

export function registerUser({ name, username, password }) {
  const users = ensureDefaultUsers();
  const cleanName = String(name || '').trim();
  const cleanUsername = String(username || '').trim();
  const cleanPassword = String(password || '');

  if (!cleanName) return { ok: false, message: 'Nama wajib diisi.' };
  if (cleanUsername.length < 3) return { ok: false, message: 'Username minimal 3 karakter.' };
  if (!/^[a-zA-Z0-9._-]+$/.test(cleanUsername)) return { ok: false, message: 'Username hanya boleh huruf, angka, titik, _ atau -.' };
  if (cleanPassword.length < 6) return { ok: false, message: 'Password minimal 6 karakter.' };
  if (users.some((u) => u.username.toLowerCase() === cleanUsername.toLowerCase())) {
    return { ok: false, message: 'Username sudah digunakan.' };
  }

  const user = {
    id: `u${Date.now()}`,
    name: cleanName,
    username: cleanUsername,
    password: cleanPassword,
    role: 'Akses Akademik • SI',
  };
  users.push(user);
  saveUsers(users);
  localStorage.setItem(AUTH_KEY, user.username);
  updateProfile({ name: user.name, role: user.role });
  return { ok: true, user };
}

export function logout() {
  localStorage.removeItem(AUTH_KEY);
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

export function getAllAchievements() {
  return [...customAchievements, ...ACHIEVEMENTS];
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
        studentName: student?.name ?? 'Tidak diketahui',
        nim: student?.nim ?? '-',
        angkatan: student?.angkatan ?? '-',
      };
    })
    .sort((a, b) => b.year - a.year || levelIndex(a.level) - levelIndex(b.level));
}

export function addAchievement(payload) {
  const achievement = {
    id: `c${Date.now()}`,
    ...payload,
    year: Number(payload.year),
    custom: true,
  };
  customAchievements = [achievement, ...customAchievements];
  persist();
  return achievement;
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

