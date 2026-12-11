// ---------------------------------------------------------------------------
// Kumpulan helper tampilan (HTML string) & format
// ---------------------------------------------------------------------------

export const COLORS = {
  indigo: '#0c8eca',
  blue: '#0369a1',
  sky: '#0c8eca',
  emerald: '#0a7ab0',
  teal: '#2fb0ea',
  amber: '#7dd3fc',
  rose: '#1e3a8a',
  violet: '#1e3a8a',
  slate: '#bae6fd',
};

const AVATAR_GRADIENTS = [
  'bg-sky-500',
  'bg-slate-900',
  'bg-sky-700',
  'bg-sky-600',
];

export function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

export function avatarGradient(seed = '') {
  const sum = [...seed].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return AVATAR_GRADIENTS[sum % AVATAR_GRADIENTS.length];
}

export function avatar(person, size = 'md') {
  const sizes = {
    sm: 'h-9 w-9 text-[11px]',
    md: 'h-11 w-11 text-sm',
    lg: 'h-16 w-16 text-lg',
    xl: 'h-24 w-24 text-3xl',
  };
  return `
    <div class="grid shrink-0 place-items-center rounded-full ${avatarGradient( person.name, )} font-display font-bold text-white ${sizes[size]}">
      ${initials(person.name)}
    </div>`;
}

// Semua tingkat memakai satu warna yang sama, tanpa outline.
const LEVEL_BADGE_STYLE = 'bg-[#1e3a8a] text-white';

export function levelBadge(level) {
  return `<span class="inline-flex items-center justify-center whitespace-nowrap rounded-full px-2.5 py-1 text-center text-[11px] font-semibold leading-4 ${LEVEL_BADGE_STYLE}" style="width:7.5rem;max-width:100%">${escapeHtml(level)}</span>`;
}

export function categoryBadge(category) {
  return `<span class="inline-flex items-center justify-center whitespace-nowrap rounded-full px-2.5 py-1 text-center text-[11px] font-semibold leading-4 ${LEVEL_BADGE_STYLE}" style="width:7.5rem;max-width:100%">${escapeHtml(category)}</span>`;
}

const PUBLICATION_INDEX_STYLES = {
  Scopus: 'bg-[#1e3a8a] text-white',
  'Web of Science': 'bg-[#1e3a8a] text-white',
  'Sinta 1': 'bg-emerald-100 text-emerald-800',
  'Sinta 2': 'bg-emerald-100 text-emerald-800',
  'Sinta 3': 'bg-sky-100 text-sky-800',
  'Sinta 4': 'bg-sky-100 text-sky-800',
  'Sinta 5': 'bg-slate-100 text-slate-700',
  'Sinta 6': 'bg-slate-100 text-slate-700',
  Garuda: 'bg-indigo-50 text-indigo-700',
  DOAJ: 'bg-teal-50 text-teal-700',
  'Google Scholar': 'bg-violet-50 text-violet-700',
  'Buku (ISBN)': 'bg-amber-50 text-amber-700',
};

export function publicationIndexBadge(index = '', size = 'sm') {
  const value = String(index || '').trim();
  const empty = !value || value === 'Belum diindeks';
  const style = empty
    ? 'bg-amber-50 text-amber-700'
    : PUBLICATION_INDEX_STYLES[value] ?? 'bg-slate-100 text-slate-600';
  const cls = size === 'lg' ? 'px-3 py-1.5 text-xs' : 'px-2.5 py-1 text-[11px]';
  const label = empty ? 'Belum diindeks' : value;
  return `<span class="inline-flex items-center gap-1.5 rounded-full font-semibold ${cls} ${style}"><span class="h-1.5 w-1.5 rounded-full bg-current opacity-70"></span>${escapeHtml(
    label,
  )}</span>`;
}

export function scoreTone(score) {
  if (score >= 85) return { text: 'text-sky-700', bg: 'bg-sky-700', soft: 'bg-sky-100 text-sky-800' };
  if (score >= 70) return { text: 'text-sky-600', bg: 'bg-sky-500', soft: 'bg-sky-50 text-sky-700' };
  if (score >= 55) return { text: 'text-sky-500', bg: 'bg-sky-400', soft: 'bg-sky-50 text-sky-600' };
  return { text: 'text-[#1e3a8a]', bg: 'bg-[#1e3a8a]', soft: 'bg-[#e6ecf8] text-[#1e3a8a]' };
}

export function statusBadge(status) {
  const map = {
    Aktif: 'bg-sky-50 text-sky-700',
    Cuti: 'bg-slate-100 text-slate-600',
    Lulus: 'bg-[#1e3a8a] text-white',
  };
  return `<span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${ map[status] ?? 'bg-slate-100 text-slate-600' }"><span class="h-1.5 w-1.5 rounded-full ${ status === 'Aktif' ? 'bg-sky-500' : status === 'Cuti' ? 'bg-slate-400' : 'bg-white' }"></span>${escapeHtml(status)}</span>`;
}

export function rankMedal(rank) {
  const tones = {
    'Juara 1': 'bg-sky-500 text-white',
    'Juara 2': 'bg-sky-200 text-sky-800',
    'Juara 3': 'bg-sky-100 text-sky-700',
  };
  const tone = tones[rank] || 'bg-slate-100 text-slate-500';
  const label = rank === 'Juara 1' ? '1' : rank === 'Juara 2' ? '2' : rank === 'Juara 3' ? '3' : '•';
  return `<span class="inline-grid h-7 w-7 place-items-center rounded-full ${tone} text-[11px] font-bold">${label}</span>`;
}

export function progressBar(value, tone = 'bg-indigo-500', height = 'h-2') {
  const v = Math.min(100, Math.max(0, value));
  return `
    <div class="w-full overflow-hidden rounded-full bg-slate-100 ${height}" data-tip="${Math.round(v)}%">
      <div class="${height} rounded-full ${tone} transition-all duration-300 hover:brightness-90" style="width: ${v}%"></div>
    </div>`;
}

export function ringChart(value, color = COLORS.indigo, size = 96, thickness = 9) {
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const dash = (Math.min(100, Math.max(0, value)) / 100) * c;
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" class="shrink-0">
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#e0f2fe" stroke-width="${thickness}" />
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${thickness}"
        stroke-linecap="round" stroke-dasharray="${dash} ${c - dash}" stroke-dashoffset="0"
        transform="rotate(-90 ${size / 2} ${size / 2})" />
      <text x="50%" y="48%" text-anchor="middle" dominant-baseline="middle" font-size="${size * 0.26}" font-weight="700" fill="#0a0a0a" font-family="Plus Jakarta Sans, sans-serif">${Math.round(
        value,
      )}</text>
      <text x="50%" y="66%" text-anchor="middle" dominant-baseline="middle" font-size="${size * 0.11}" fill="#94a3b8" font-family="Inter, sans-serif">skor</text>
    </svg>`;
}

export function donutChart(segments, size = 180, thickness = 22) {
  const total = segments.reduce((sum, s) => sum + s.value, 0) || 1;
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  let offset = 0;
  const circles = segments
    .map((seg) => {
      const len = (seg.value / total) * c;
      const gap = seg.value > 0 ? 2 : 0;
      const pct = Math.round((seg.value / total) * 100);
      const tip = `${escapeHtml(seg.label || '')}: ${formatNumber(seg.value)} (${pct}%)`;
      const circle = `<circle class="chart-seg cursor-pointer transition-all duration-200" data-tip="${tip}" cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${seg.color}"
        stroke-width="${thickness}" stroke-dasharray="${Math.max(len - gap, 0)} ${c - Math.max(len - gap, 0)}"
        stroke-dashoffset="${-offset}" transform="rotate(-90 ${size / 2} ${size / 2})" />`;
      offset += len;
      return circle;
    })
    .join('');
  const legend = segments.map((s) => `${escapeHtml(s.label || '')}:${formatNumber(s.value)}`).join(' | ');
  return `<div class="chart-hover-wrap relative inline-flex shrink-0" data-total="${total}" data-legend="${escapeHtml(legend)}">
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" class="shrink-0">${circles}</svg>
  </div>`;
}

export function sparkline(points, width = 320, height = 96, color = COLORS.indigo) {
  if (!points.length) return '';
  const rawMin = Math.min(...points);
  const rawMax = Math.max(...points);
  const minY = Math.max(0, Math.floor((rawMin - 0.2) * 10) / 10);
  const maxY = Math.min(4, Math.ceil((rawMax + 0.2) * 10) / 10);
  const range = maxY - minY || 0.5;
  const padX = 18;
  const padTop = 14;
  const padBottom = 18;
  const innerW = width - padX * 2;
  const innerH = height - padTop - padBottom;
  const stepX = innerW / Math.max(points.length - 1, 1);
  const coords = points.map((p, i) => {
    const x = padX + i * stepX;
    const y = padTop + innerH - ((p - minY) / range) * innerH;
    return [x, y, p, i];
  });
  const line = coords.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const area = `${line} L${(padX + innerW).toFixed(1)},${(padTop + innerH).toFixed(1)} L${padX.toFixed(1)},${(padTop + innerH).toFixed(1)} Z`;
  const ticks = 4;
  const grid = Array.from({ length: ticks + 1 }, (_, i) => {
    const v = minY + (range / ticks) * i;
    const y = padTop + innerH - ((v - minY) / range) * innerH;
    return `
      <line x1="${padX}" y1="${y.toFixed(1)}" x2="${(padX + innerW).toFixed(1)}" y2="${y.toFixed(1)}" stroke="#e2e8f0" stroke-width="1" stroke-dasharray="${i === 0 ? '' : '4 3'}" vector-effect="non-scaling-stroke" />
      <text x="${(padX - 6).toFixed(1)}" y="${(y + 3).toFixed(1)}" text-anchor="end" font-size="8" fill="#94a3b8" font-family="Inter, sans-serif">${v.toFixed(2)}</text>`;
  }).join('');

  const maxIdx = points.indexOf(rawMax);
  const minIdx = points.indexOf(rawMin);
  const showLabel = (i) => points.length <= 6 || i === 0 || i === points.length - 1 || i === maxIdx || i === minIdx || i % 2 === 0;

  const dots = coords
    .map(
      ([x, y, p, i]) =>
        `<span class="absolute -translate-x-1/2 -translate-y-1/2" data-tip="Semester ${i + 1}: ${p.toFixed(2)}" style="left:${((x / width) * 100).toFixed(2)}%;top:${((y / height) * 100).toFixed(2)}%">
          <span class="block h-2.5 w-2.5 rounded-full border-2 bg-white transition-transform duration-150 hover:scale-150" style="border-color:${color}"></span>
          ${showLabel(i) ? `<span class="pointer-events-none absolute left-1/2 top-[-14px] -translate-x-1/2 whitespace-nowrap text-[9px] font-semibold ${p === rawMax ? 'text-sky-700' : 'text-slate-500'}">${p.toFixed(2)}</span>` : ''}
        </span>`,
    )
    .join('');
  return `
    <div class="relative h-full w-full">
      <svg viewBox="0 0 ${width} ${height}" class="h-full w-full overflow-visible" preserveAspectRatio="none">
        ${grid}
        <path d="${area}" fill="${color}" fill-opacity="0.10" />
        <path d="${line}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" />
      </svg>
      ${dots}
    </div>`;
}

export function formatNumber(value) {
  return new Intl.NumberFormat('id-ID').format(value);
}

export function toast(message) {
  const container = document.getElementById('toast-root');
  if (!container) return;
  const el = document.createElement('div');
  el.className =
    'pointer-events-auto flex items-center gap-3 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white animate-rise';
  el.innerHTML = `<span class="grid h-6 w-6 place-items-center rounded-full bg-sky-500"><svg viewBox="0 0 24 24" fill="none" class="h-3.5 w-3.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 6.5"/></svg></span>${escapeHtml(
    message,
  )}`;
  container.appendChild(el);
  setTimeout(() => {
    el.style.transition = 'opacity .3s, transform .3s';
    el.style.opacity = '0';
    el.style.transform = 'translateY(8px)';
    setTimeout(() => el.remove(), 300);
  }, 2600);
}

export function initChartHovers(root = document) {
  let tip = document.getElementById('chart-tip');
  if (!tip) {
    tip = document.createElement('div');
    tip.id = 'chart-tip';
    tip.className = 'pointer-events-none fixed z-[100] hidden rounded-lg bg-slate-900 px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-lg';
    document.body.appendChild(tip);
  }
  const show = (text, evt) => {
    if (!text) return;
    tip.textContent = text;
    tip.classList.remove('hidden');
    // html punya CSS zoom (lihat style.css), jadi satuan CSS != piksel layar.
    // Ukur faktor skala sebenarnya agar tooltip tepat di dekat kursor.
    tip.style.left = '100px';
    tip.style.top = '100px';
    const probe = tip.getBoundingClientRect();
    const k = probe.left / 100 || 1; // piksel layar per 1px CSS
    const gap = 12;
    const w = probe.width;
    const h = probe.height;
    // Hitung dalam piksel layar, lalu bagi k untuk jadi satuan CSS
    let x = evt.clientX + gap;
    let y = evt.clientY + gap;
    if (x + w + 8 > window.innerWidth) x = evt.clientX - w - gap;
    if (y + h + 8 > window.innerHeight) y = evt.clientY - h - gap;
    x = Math.max(4, x);
    y = Math.max(4, y);
    tip.style.left = x / k + 'px';
    tip.style.top = y / k + 'px';
  };
  const forceHide = () => tip.classList.add('hidden');
  // Abaikan event mouse tiruan yang dikirim browser tepat setelah sentuhan.
  const hide = () => { if (Date.now() - Number(tip.dataset.lastTouch || 0) > 700) forceHide(); };

  // Perangkat sentuh (Android): ketuk elemen grafik untuk menampilkan tooltip,
  // ketuk di tempat lain untuk menutupnya.
  if (!tip.dataset.touchBound) {
    tip.dataset.touchBound = '1';
    let hideTimer;
    document.addEventListener(
      'touchstart',
      (e) => {
        const el = e.target.closest?.('[data-tip]');
        clearTimeout(hideTimer);
        tip.dataset.lastTouch = String(Date.now());
        if (!el) { forceHide(); return; }
        const t = e.touches[0];
        show(el.getAttribute('data-tip') || '', { clientX: t.clientX, clientY: t.clientY - 28 });
        hideTimer = setTimeout(forceHide, 2500);
      },
      { passive: true },
    );
  }

  root.querySelectorAll('.chart-hover-wrap').forEach((wrap) => {
    const segs = [...wrap.querySelectorAll('.chart-seg')];
    const centerText = wrap.querySelector('[data-center]') || wrap.parentElement?.querySelector('[data-center]');
    const defaultCenter = centerText ? centerText.textContent : null;
    segs.forEach((seg) => {
      seg.addEventListener('mouseenter', (e) => {
        segs.forEach((s) => { s.style.opacity = s === seg ? '1' : '0.35'; s.style.filter = ''; });
        const t = seg.getAttribute('data-tip') || '';
        if (centerText) {
          const m = t.match(/:\s*([0-9.,]+)/);
          centerText.textContent = m ? m[1] : (defaultCenter || '');
        }
        show(t, e);
      });
      seg.addEventListener('mousemove', (e) => show(seg.getAttribute('data-tip') || '', e));
      seg.addEventListener('mouseleave', () => {
        segs.forEach((s) => { s.style.opacity = '1'; s.style.filter = ''; });
        if (centerText && defaultCenter != null) centerText.textContent = defaultCenter;
        hide();
      });
      seg.dataset.baseWidth = seg.getAttribute('stroke-width') || '22';
    });
    wrap.addEventListener('mouseleave', hide);
  });

  // Generic bars/points with data-tip
  root.querySelectorAll('[data-tip]:not(.chart-seg)').forEach((el) => {
    el.addEventListener('mouseenter', (e) => { el.style.filter = 'brightness(0.92)'; show(el.getAttribute('data-tip') || '', e); });
    el.addEventListener('mousemove', (e) => show(el.getAttribute('data-tip') || '', e));
    el.addEventListener('mouseleave', () => { el.style.filter = ''; hide(); });
  });

  // Trend line chart hover (svg polylines/circles grouped by data-series)
  root.querySelectorAll('svg .chart-point').forEach((pt) => {
    pt.addEventListener('mouseenter', (e) => { pt.setAttribute('r', String(parseFloat(pt.getAttribute('r') || '3') + 2)); show(pt.getAttribute('data-tip') || '', e); });
    pt.addEventListener('mousemove', (e) => show(pt.getAttribute('data-tip') || '', e));
    pt.addEventListener('mouseleave', () => { pt.setAttribute('r', pt.dataset.r || '3'); hide(); });
  });
}
