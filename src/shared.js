import { COLORS } from './ui';
import { levelIndex } from './scoring';
import { icon } from './icons';

export const LEVEL_COLOR = {
  Internasional: '#8b5cf6', // ungu
  Nasional: '#0c8eca', // biru
  Provinsi: '#10b981', // hijau
  Universitas: '#f59e0b', // kuning
  Fakultas: '#f43f5e', // merah muda
};

export function ringColor(score) {
  if (score >= 85) return '#10b981';
  if (score >= 70) return '#0c8eca';
  if (score >= 55) return '#f59e0b';
  return '#f43f5e';
}

export function hasLevel(student, level) {
  const target = levelIndex(level);
  return student.achievements.some((a) => levelIndex(a.level) <= target);
}

export function sectionTitle(title, subtitle, action = '') {
  return `<div class="flex flex-wrap items-end justify-between gap-3">
    <div>
      <h2 class="font-display text-[15px] font-bold text-slate-900">${title}</h2>
      ${subtitle ? `<p class="mt-0.5 text-xs text-slate-500">${subtitle}</p>` : ''}
    </div>
    ${action}
  </div>`;
}

export function emptyState(title, subtitle, action = '') {
  return `<div class="flex flex-col items-center justify-center gap-2 rounded-2xl    bg-white/60 px-6 py-12 text-center">
    <span class="grid h-12 w-12 place-items-center rounded-full bg-indigo-50 text-indigo-500">${icon(
      'search',
      'h-5 w-5',
    )}</span>
    <p class="font-display text-sm font-bold text-slate-700">${title}</p>
    <p class="max-w-sm text-xs text-slate-500">${subtitle}</p>
    ${action}
  </div>`;
}
