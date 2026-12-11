// ---------------------------------------------------------------------------
// Logika penilaian kinerja mahasiswa
// Skor Akomodik  : 85% dari IPK (skala 4) + bonus capaian akademik (maks 15)
// Skor Non-Akademik : akumulasi poin prestasi non-akademik berbobot tingkat
// Skor Kinerja  : 60% Akademik + 40% Non-Akademik
// ---------------------------------------------------------------------------

export const LEVEL_ORDER = ['Internasional', 'Nasional', 'Provinsi', 'Universitas', 'Fakultas'];

const LEVEL_NON_ACADEMIC_BASE = {
  Internasional: 100,
  Nasional: 80,
  Provinsi: 60,
  Universitas: 42,
  Fakultas: 28,
};

const LEVEL_ACADEMIC_BONUS = {
  Internasional: 7,
  Nasional: 6,
  Provinsi: 5,
  Universitas: 3.5,
  Fakultas: 2,
};

export const RANK_FACTOR = {
  'Juara 1': 1,
  'Juara 2': 0.85,
  'Juara 3': 0.7,
  Terbaik: 0.9,
  Diterbitkan: 0.8,
  Finalis: 0.55,
  Nominasi: 0.5,
  Peserta: 0.4,
};

const clamp = (value, min = 0, max = 100) => Math.min(max, Math.max(min, value));

export function rankFactor(rank) {
  return RANK_FACTOR[rank] ?? 0.5;
}

export function levelIndex(level) {
  const i = LEVEL_ORDER.indexOf(level);
  return i === -1 ? LEVEL_ORDER.length : i;
}

export function computeMetrics(ipk, achievements) {
  const academicAchievements = achievements.filter((a) => a.category === 'Akademik');
  const nonAcademicAchievements = achievements.filter((a) => a.category !== 'Akademik');

  const academicBonus = Math.min(
    15,
    academicAchievements.reduce(
      (sum, a) => sum + (LEVEL_ACADEMIC_BONUS[a.level] ?? 2) * rankFactor(a.rank),
      0,
    ),
  );

  const nonAcademicPoints = Math.min(
    100,
    nonAcademicAchievements.reduce(
      (sum, a) => sum + ((LEVEL_NON_ACADEMIC_BASE[a.level] ?? 28) / 100) * 34 * rankFactor(a.rank),
      0,
    ),
  );

  const academicScore = Math.round(clamp(0.85 * ((ipk / 4) * 100) + academicBonus));
  const nonAcademicScore = Math.round(clamp(nonAcademicPoints));
  const overallScore = Math.round(0.6 * academicScore + 0.4 * nonAcademicScore);

  const levels = achievements.map((a) => a.level);
  const topLevel = LEVEL_ORDER.find((lvl) => levels.includes(lvl)) ?? 'Belum ada';

  const nationalPlus = achievements.filter(
    (a) => a.level === 'Nasional' || a.level === 'Internasional',
  ).length;

  return {
    academicScore,
    nonAcademicScore,
    overallScore,
    academicCount: academicAchievements.length,
    nonAcademicCount: nonAcademicAchievements.length,
    totalAchievements: achievements.length,
    topLevel,
    nationalPlus,
    isOutstanding: nationalPlus > 0,
    achievements,
  };
}
