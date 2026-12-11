import { COLORS } from './ui';
import { levelIndex } from './scoring';
import { icon } from './icons';

export const LEVEL_COLOR = {
  Internasional: '#1e3a8a',
  Nasional: '#0369a1',
  Provinsi: '#0c8eca',
  Universitas: '#2fb0ea',
  Fakultas: '#7dd3fc',
};

export function ringColor(score) {
  if (score >= 85) return '#0369a1';
  if (score >= 70) return '#0c8eca';
  if (score >= 55) return '#2fb0ea';
  return '#1e3a8a';
}

export function hasLevel(student, level) {
  const target = levelIndex(level);
  return student.achievements.some((a) => levelIndex(a.level) <= target);
}

export function sectionTitle(title, subtitle, action = '') {
  return `<div class="flex flex-wrap items-end justify-between gap-3">
    <div>
      <h2 class="font-display text-base font-bold text-slate-900">${title}</h2>
      ${subtitle ? `<p class="mt-0.5 text-xs text-slate-500">${subtitle}</p>` : ''}
    </div>
    ${action}
  </div>`;
}

export function emptyState(title, subtitle, action = '') {
  return `<div class="flex flex-col items-center justify-center gap-2 rounded-2xl border bg-slate-50 px-6 py-12 text-center">
    <span class="grid h-12 w-12 place-items-center rounded-full bg-white text-slate-400">${icon(
      'search',
      'h-5 w-5',
    )}</span>
    <p class="font-display text-sm font-bold text-slate-700">${title}</p>
    <p class="max-w-sm text-xs text-slate-500">${subtitle}</p>
    ${action}
  </div>`;
}
