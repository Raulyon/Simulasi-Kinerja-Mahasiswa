import { getAllStudents, getAchievementsDetailed, getProgramStats, getRole, isLoggedIn, ROLES } from '../store';
import { COLORS, avatar, donutChart, escapeHtml, levelBadge, rankMedal, scoreTone } from '../ui';
import { icon } from '../icons';
import { LEVEL_COLOR, sectionTitle } from '../shared';

const TREND_LEVELS = ['Internasional', 'Nasional', 'Provinsi', 'Universitas', 'Fakultas'];

function academicLabel(year) {
  return `${year}/${String((year + 1) % 100).padStart(2, '0')}`;
}

function trendLineChart(years, series) {
  const width = 640;
  const height = 220;
  const padL = 30;
  const padR = 16;
  const padT = 16;
  const padB = 32;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;
  const maxVal = Math.max(1, ...series.flatMap((s) => s.values));
  const n = years.length;
  const xAt = (i) => (n <= 1 ? padL + innerW / 2 : padL + (i / (n - 1)) * innerW);
  const yAt = (v) => padT + innerH - (v / maxVal) * innerH;

  const gridLines = Array.from({ length: 5 }, (_, k) => {
    const gy = padT + (innerH / 4) * k;
    const value = Math.round(maxVal * (1 - k / 4));
    return (
      `<line x1="${padL}" y1="${gy}" x2="${width - padR}" y2="${gy}" stroke="#e0f2fe" stroke-width="1"/>` +
      `<text x="${padL - 6}" y="${gy + 3}" text-anchor="end" font-size="9" fill="#737373">${value}</text>`
    );
  }).join('');

  const paths = series
    .map((s) => {
      const points = s.values.map((v, i) => [xAt(i), yAt(v)]);
      const d = points
        .map(([px, py], i) => `${i === 0 ? 'M' : 'L'}${px.toFixed(1)},${py.toFixed(1)}`)
        .join(' ');
      const dots = points
        .map(
          ([px, py], i) =>
            `<circle class="chart-point" data-r="3" data-tip="${escapeHtml(s.level)} · TA ${academicLabel(years[i])}: ${s.values[i]}" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="3" fill="${s.color}"></circle>`,
        )
        .join('');
      return `<g><path d="${d}" fill="none" stroke="${s.color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>${dots}</g>`;
    })
    .join('');

  const xLabels = years
    .map(
      (year, i) =>
        `<text x="${xAt(i)}" y="${height - 10}" text-anchor="${n > 1 && i === n - 1 ? 'end' : n > 1 && i === 0 ? 'start' : 'middle'}" font-size="10" fill="#404040">TA ${academicLabel(
          year,
        )}</text>`,
    )
    .join('');

  return `<svg viewBox="0 0 ${width} ${height}" class="h-auto w-full">${gridLines}${paths}${xLabels}</svg>`;
}

export function pageDashboard() {
  const page = document.getElementById('page');
  const loggedIn = isLoggedIn();
  const stats = getProgramStats();
  const students = getAllStudents();
  const topStudents = [...students].sort((a, b) => b.metrics.overallScore - a.metrics.overallScore).slice(0, 5);
  const angkatanList = [...new Set(students.map((s) => s.angkatan))].sort((a, b) => b - a);
  const defaultAngkatan = angkatanList[0] ?? '';
  const allAchievements = getAchievementsDetailed();
  const recent = allAchievements.slice(0, 6);
  const activeCount = students.filter((s) => s.status === 'Aktif').length;

  const acadYears = [...new Set(allAchievements.map((a) => a.year))].sort((a, b) => a - b);
  const perAcadYear = acadYears.map((year) => {
    const counts = TREND_LEVELS.map(
      (level) => allAchievements.filter((a) => a.year === year && a.level === level).length,
    );
    return {
      year,
      counts,
      total: allAchievements.filter((a) => a.year === year).length,
    };
  });
  const maxPerYear = Math.max(1, ...perAcadYear.flatMap((r) => r.counts));
  const trendYears = acadYears.slice(-3);
  const trendSeries = TREND_LEVELS.map((level) => ({
    level,
    color: LEVEL_COLOR[level],
    values: trendYears.map(
      (year) => allAchievements.filter((a) => a.year === year && a.level === level).length,
    ),
  }));

  const maxLevel = Math.max(1, ...stats.byLevel.map((l) => l.count));
  const levelBars = stats.byLevel
    .map(
      (row) => `<div class="group flex items-center gap-3" data-tip="${row.level}: ${row.count} prestasi">
        <span class="w-24 shrink-0 text-sm font-medium text-slate-600 @md:w-28">${row.level}</span>
        <div class="h-3.5 flex-1 overflow-hidden rounded-full bg-slate-100">
          <div class="bar-grow h-3.5 rounded-full transition-all duration-200 group-hover:brightness-90" style="width:${Math.max(
            row.count ? 8 : 0,
            (row.count / maxLevel) * 100,
          )}%;background:${LEVEL_COLOR[row.level]}"></div>
        </div>
        <span class="w-8 shrink-0 text-right text-base font-bold text-slate-900">${row.count}</span>
      </div>`,
    )
    .join('');

  const akademik = stats.byCategory.find((c) => c.category === 'Akademik')?.count ?? 0;
  const nonAkademik = stats.byCategory.find((c) => c.category === 'Non-Akademik')?.count ?? 0;
  const totalCat = akademik + nonAkademik || 1;

  const kpis = [
    { label: 'Total Mahasiswa', value: stats.totalStudents, decimals: 0, sub: `${activeCount} mahasiswa aktif`, icon: 'users', chip: 'bg-chart-sky/15 text-chart-sky-dark', blob: 'bg-chart-sky/15', bar: 'bg-chart-sky' },
    { label: 'Mahasiswa Berprestasi', value: stats.outstanding, decimals: 0, sub: 'punya capaian nasional+', icon: 'star', chip: 'bg-chart-amber/15 text-chart-amber-dark', blob: 'bg-chart-amber/15', bar: 'bg-chart-amber' },
    { label: 'Total Prestasi', value: stats.totalAchievements, decimals: 0, sub: `${stats.nationalPlus} tingkat nasional+`, icon: 'trophy', chip: 'bg-chart-emerald/15 text-chart-emerald-dark', blob: 'bg-chart-emerald/15', bar: 'bg-chart-emerald' },
    { label: 'Rata-rata IPK', value: stats.avgIpk, decimals: 2, sub: 'dari skala 4.00', icon: 'chart', chip: 'bg-chart-violet/15 text-chart-violet-dark', blob: 'bg-chart-violet/15', bar: 'bg-chart-violet' },
  ];

  const outstandingPct = Math.round((stats.outstanding / (stats.totalStudents || 1)) * 100);

  page.innerHTML = `
  <div class="space-y-4 stagger">
    ${
      loggedIn
        ? ''
        : `<div class="flex items-center gap-3 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-800  " style="animation:none">
      <span class="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-amber-100 text-amber-600">${icon('user', 'h-4 w-4')}</span>
      <p class="min-w-0 flex-1 text-[13px] leading-snug"><span class="font-bold">Tampilan publik.</span> Anda hanya dapat melihat ringkasan dashboard. Tekan <span class="font-bold">ikon profil</span> di kanan atas untuk masuk dan membuka fitur lainnya.</p>
    </div>`
    }

    <section class="hero-bg relative overflow-hidden rounded-3xl p-6 text-white   @xl:p-9" style="animation:none">
      <div class="hero-dots pointer-events-none absolute inset-0"></div>
      <div class="relative grid items-center gap-8 @3xl:grid-cols-[1.5fr_1fr]">
        <div>
          <span class="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-white   ">
            ${icon('sparkles', 'h-3.5 w-3.5')} Prodi Sistem Informasi
          </span>
          <h2 class="mt-4 max-w-xl font-display text-2xl font-extrabold leading-tight @xl:text-[2rem]">
            Pantau kinerja &amp; prestasi mahasiswa dalam satu tempat.
          </h2>
          <p class="mt-3 max-w-lg text-sm leading-relaxed text-white/80">
            Telusuri capaian akademik dan non-akademik setiap mahasiswa, bandingkan performa, dan temukan bibit unggul dengan cepat.
          </p>
          <div class="mt-6 flex flex-wrap gap-2.5">
            ${
              loggedIn
                ? `<a href="#/mahasiswa" data-nav class="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-indigo-700   transition hover:-translate-y-0.5 hover:bg-indigo-50">
              ${icon('search', 'h-4 w-4')} Cari Mahasiswa
            </a>`
                : `<button type="button" data-action="login" class="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-indigo-700   transition hover:-translate-y-0.5 hover:bg-indigo-50">
              ${icon('user', 'h-4 w-4')} Masuk untuk akses penuh
            </button>`
            }
            ${
              getRole() === ROLES.MAHASISWA
                ? `<button type="button" data-action="add-achievement" class="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-slate-900   transition hover:-translate-y-0.5 hover:bg-amber-300">
              ${icon('plus', 'h-4 w-4')} Ajukan Prestasi
            </button>`
                : ''
            }
          </div>
        </div>
        <div class="hidden @3xl:block">
          <div class="rounded-2xl bg-white/12 p-5   ">
            <div class="flex items-center justify-between">
              <p class="text-[11px] font-bold uppercase tracking-wider text-white/80">Mahasiswa Berprestasi</p>
              <span class="grid h-7 w-7 place-items-center rounded-lg bg-amber-400 text-slate-900">${icon('star', 'h-4 w-4')}</span>
            </div>
            <p class="mt-3 font-display text-4xl font-extrabold"><span data-count="${stats.outstanding}">${stats.outstanding}</span><span class="text-lg font-semibold text-white/60">/${stats.totalStudents}</span></p>
            <div class="mt-3 h-2 overflow-hidden rounded-full bg-white/20">
              <div class="h-2 rounded-full bg-amber-400" style="width:${outstandingPct}%"></div>
            </div>
            <p class="mt-2.5 text-[11px] leading-relaxed text-white/75">${outstandingPct}% memiliki setidaknya satu prestasi tingkat nasional atau internasional.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-3 @xl:gap-3.5">
      ${kpis
        .map(
          (k) => `<div class="card card-hover group relative overflow-hidden p-4 @xl:p-5">
            <span class="relative grid h-10 w-10 place-items-center rounded-xl ${k.chip}">${icon(k.icon, 'h-5 w-5')}</span>
            <p class="relative mt-3 font-display text-2xl font-extrabold text-slate-900 @xl:text-3xl"><span data-count="${k.value}" data-decimals="${k.decimals}">${Number(k.value).toFixed(k.decimals)}</span></p>
            <p class="relative text-xs font-bold text-slate-600">${k.label}</p>
            <p class="relative mt-0.5 text-[11px] text-slate-400">${k.sub}</p>
            <span class="absolute inset-x-0 bottom-0 h-1 ${k.bar} opacity-0 transition-opacity duration-300 group-hover:opacity-100"></span>
          </div>`,
        )
        .join('')}
    </section>

    <section class="grid gap-3.5 @3xl:grid-cols-3">
      <div class="card @container flex flex-col p-5 @3xl:col-span-2">
        ${sectionTitle('Sebaran Prestasi per Tingkat', 'Distribusi capaian mahasiswa berdasarkan level kompetisi')}
        <div class="mt-4 flex flex-1 flex-col justify-between gap-4">${levelBars}</div>
      </div>
      <div class="card p-5">
        ${sectionTitle('Kategori Prestasi', 'Perbandingan akademik & non-akademik')}
        <div class="mt-3 flex flex-col items-center gap-3">
          <div class="relative w-full max-w-[16rem] @3xl:max-w-[19rem]">
            ${donutChart(
              [
                { value: akademik, color: COLORS.indigo, label: 'Akademik' },
                { value: nonAkademik, color: COLORS.rose, label: 'Non-Akademik' },
              ],
              168,
              22,
              true,
            )}
            <div class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span data-center class="font-display text-2xl font-extrabold text-slate-900">${totalCat}</span>
              <span class="text-[10px] uppercase tracking-wider text-slate-400">prestasi</span>
            </div>
          </div>
          <div class="w-full space-y-2">
            <div class="flex items-center justify-between text-sm">
              <span class="flex items-center gap-2 font-medium text-slate-600"><span class="h-2.5 w-2.5 rounded-full" style="background:${COLORS.indigo}"></span>Akademik</span>
              <span class="font-bold text-slate-800">${akademik} <span class="text-[11px] font-normal text-slate-400">(${Math.round((akademik / totalCat) * 100)}%)</span></span>
            </div>
            <div class="flex items-center justify-between text-sm">
              <span class="flex items-center gap-2 font-medium text-slate-600"><span class="h-2.5 w-2.5 rounded-full" style="background:${COLORS.rose}"></span>Non-Akademik</span>
              <span class="font-bold text-slate-800">${nonAkademik} <span class="text-[11px] font-normal text-slate-400">(${Math.round((nonAkademik / totalCat) * 100)}%)</span></span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="grid gap-3.5 @3xl:grid-cols-2">
      <div class="card flex flex-col p-5">
        ${sectionTitle('Prestasi per Tahun Akademik', 'Jumlah prestasi per tingkat pada setiap tahun akademik')}
        <div class="mt-3 flex flex-1 flex-col">
          <div class="mb-3 flex flex-wrap gap-x-4 gap-y-1.5">
            ${TREND_LEVELS.map(
              (level) => `<span class="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                <span class="h-2.5 w-2.5 rounded-full" style="background:${LEVEL_COLOR[level]}"></span>${level}
              </span>`,
            ).join('')}
          </div>
          <div class="flex min-h-[11rem] flex-1 items-stretch justify-between gap-2">
            ${perAcadYear
              .map(
                (row) => `<div class="flex min-w-0 flex-1 flex-col items-center gap-2">
                  <div class="flex w-full flex-1 items-stretch justify-center gap-0.5 @md:gap-1.5">
                    ${row.counts
                      .map(
                        (count, i) => `<div class="flex min-w-0 max-w-12 flex-1 flex-col items-center">
                          <div style="flex:${maxPerYear + 0.6 - count} 1 0%"></div>
                          <span class="mb-1 text-[9px] font-bold ${count ? 'text-slate-500' : 'text-slate-300'}">${count}</span>
                          <div class="w-full rounded-t transition-all duration-200" data-tip="TA ${academicLabel(row.year)} · ${TREND_LEVELS[i]}: ${count}" style="flex:${count} 1 0%;min-height:${
                            count ? 4 : 3
                          }px;background:${LEVEL_COLOR[TREND_LEVELS[i]]};${count ? '' : 'opacity:.35'}"></div>
                        </div>`,
                      )
                      .join('')}
                  </div>
                  <div class="text-center">
                    <p class="text-[11px] font-semibold text-slate-600">TA ${academicLabel(row.year)}</p>
                    <p class="text-[10px] text-slate-400">${row.total} prestasi</p>
                  </div>
                </div>`,
              )
              .join('')}
          </div>
        </div>
      </div>

      <div class="card @container flex flex-col p-5">
        ${sectionTitle('Tren Prestasi 3 Tahun Akademik', 'Perkembangan capaian berdasarkan tingkat')}
        <div class="mt-3 flex flex-1 items-center">${trendLineChart(trendYears, trendSeries)}</div>
        <div class="mt-3 grid grid-cols-[repeat(auto-fit,minmax(5.5rem,1fr))] gap-x-4 gap-y-2">
          ${trendSeries
            .map(
              (s) => `<div class="flex flex-col items-start gap-0.5">
                <span class="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                  <span class="h-2 w-2 rounded-full" style="background:${s.color}"></span>${s.level}
                </span>
                <span class="text-xs font-bold text-slate-800">${s.values[s.values.length - 1] ?? 0}</span>
              </div>`,
            )
            .join('')}
        </div>
      </div>
    </section>

    <section class="grid gap-3.5 @3xl:grid-cols-3">
      <div class="card flex flex-col overflow-hidden @3xl:col-span-2">
        <div class="p-5 pb-3">
          <div class="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 class="font-display text-base font-bold text-slate-900">Prestasi Mahasiswa per Angkatan</h2>
              <p class="mt-0.5 text-xs text-slate-500">Daftar mahasiswa dan jumlah prestasi berdasarkan angkatan.</p>
            </div>
            <div class="flex items-center gap-2">
              <select id="dashAngkatan" class="h-9 rounded-lg bg-white px-3 text-xs font-semibold text-slate-600     ">
                <option value="all">Semua Angkatan</option>
                ${angkatanList.map((y) => `<option value="${y}">Angkatan ${y}</option>`).join('')}
              </select>
              ${loggedIn ? `<a href="#/mahasiswa" data-nav class="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-700">Lihat semua ${icon('arrowRight', 'h-3.5 w-3.5')}</a>` : ''}
            </div>
          </div>
        </div>
        <div id="dashPrestasiByAngkatan" class="@container flex flex-1 flex-col  "></div>
      </div>

      <div class="card flex flex-col p-5">
        ${sectionTitle('Prestasi Terbaru', 'Capaian terakhir mahasiswa')}
        <div class="mt-3 flex flex-1 flex-col justify-between gap-2.5">
          ${recent
            .map(
              (a) => `<div class="flex gap-3">
                <span class="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-50">${rankMedal(
                  a.rank,
                )}</span>
                <div class="min-w-0 flex-1">
                  <p class="truncate text-sm font-semibold text-slate-800" title="${escapeHtml(a.title)}">${escapeHtml(
                    a.title,
                  )}</p>
                  <p class="truncate text-[11px] text-slate-400">${escapeHtml(a.studentName)} • ${a.year}</p>
                  <div class="mt-1">${levelBadge(a.level)}</div>
                </div>
              </div>`,
            )
            .join('')}
        </div>
      </div>
    </section>
  </div>`;

  const select = document.getElementById('dashAngkatan');
  const container = document.getElementById('dashPrestasiByAngkatan');
  const renderList = (val) => {
    const list = students
      .filter((s) => val === 'all' || String(s.angkatan) === String(val))
      .sort((a, b) => b.metrics.totalAchievements - a.metrics.totalAchievements || b.metrics.overallScore - a.metrics.overallScore)
      .slice(0, 8);
    if (!list.length) {
      container.innerHTML = `<div class="px-5 py-10 text-center text-sm text-slate-500">Belum ada data prestasi untuk angkatan ini.</div>`;
      return;
    }
    container.innerHTML = list
      .map(
        (s) => `<${loggedIn ? `a href="#/mahasiswa/${s.nim}" data-nav` : 'div'} class="flex items-center gap-3 px-4 py-3 transition hover:bg-indigo-50/50 @lg:px-5">
          <span class="hidden w-10 shrink-0 text-center text-xs font-extrabold text-indigo-600 @lg:block">${s.angkatan}</span>
          ${avatar(s, 'sm')}
          <span class="min-w-0 flex-1">
            <span class="block truncate text-sm font-semibold text-slate-800">${escapeHtml(s.name)}</span>
            <span class="block text-[11px] text-slate-400">${s.nim} • Angkatan ${s.angkatan}</span>
          </span>
          <span class="hidden w-14 shrink-0 text-center @md:block">
            <span class="block text-[11px] text-slate-400">IPK</span>
            <span class="block text-sm font-bold text-slate-700">${s.ipk.toFixed(2)}</span>
          </span>
          <span class="hidden shrink-0 justify-center @xl:flex">${levelBadge(s.metrics.topLevel)}</span>
          <span class="w-14 shrink-0 text-center">
            <span class="block font-display text-lg font-extrabold text-slate-900">${s.metrics.totalAchievements}</span>
            <span class="block text-[11px] text-slate-400">prestasi</span>
          </span>
        </${loggedIn ? 'a' : 'div'}>`,
      )
      .join('');
  };
  if (select && container) {
    renderList(select.value || 'all');
    select.addEventListener('change', () => renderList(select.value));
  }
}

