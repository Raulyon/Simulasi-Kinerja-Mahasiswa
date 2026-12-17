const ICONS = {
  dashboard:
    '<rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/>',
  users:
    '<path d="M16 19v-1.5A3.5 3.5 0 0012.5 14h-5A3.5 3.5 0 004 17.5V19"/><circle cx="10" cy="8" r="3.2"/><path d="M20 19v-1.5a3.5 3.5 0 00-2.6-3.38M15.5 5.1a3.2 3.2 0 010 5.8"/>',
  trophy:
    '<path d="M7 4h10v5a5 5 0 01-10 0V4z"/><path d="M7 5.5H4.5A1.5 1.5 0 003 7a4 4 0 004 4M17 5.5h2.5A1.5 1.5 0 0121 7a4 4 0 01-4 4"/><path d="M12 14v4M8.5 21h7M9.5 18h5"/>',
  chart: '<path d="M4 20V4M4 20h16M8.5 20v-6M13 20V9M17.5 20v-9"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.2-3.2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  bell: '<path d="M15 17h5l-1.4-1.4A2 2 0 0118 14.2V11a6 6 0 10-12 0v3.2a2 2 0 01-.6 1.4L4 17h5"/><path d="M10 17a2 2 0 004 0"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  arrowLeft: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
  arrowRight: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M4 7l8 6 8-6"/>',
  phone:
    '<path d="M5 4h3l1.5 4-2 1.5a12 12 0 006 6l1.5-2 4 1.5v3a2 2 0 01-2.2 2A16 16 0 013 5.2 2 2 0 015 4z"/>',
  pin: '<path d="M12 21s7-5.5 7-11a7 7 0 10-14 0c0 5.5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  star: '<path d="M12 3.5l2.6 5.3 5.9.86-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.86L12 3.5z"/>',
  download: '<path d="M12 4v11m0 0l-4-4m4 4l4-4"/><path d="M5 19h14"/>',
  refresh:
    '<path d="M4 4v5h5M20 20v-5h-5"/><path d="M5.5 15A7 7 0 0018 8.5L20 9M18.5 9A7 7 0 006 15.5L4 15"/>',
  building:
    '<path d="M4 20V6a2 2 0 012-2h6a2 2 0 012 2v14M14 20V9h4a2 2 0 012 2v9M4 20h16M7 8h2M7 11h2M7 14h2M7 17h2"/>',
  sparkles:
    '<path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3zM18 14l.8 2.2L21 17l-2.2.8L18 20l-.8-2.2L15 17l2.2-.8L18 14z"/>',
  filter: '<path d="M4 5h16l-6.5 7.5V19l-3 1v-7.5L4 5z"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 6.5"/>',
  chevronDown: '<path d="M6 9l6 6 6-6"/>',
  cert: '<rect x="4" y="3.5" width="16" height="12" rx="2"/><path d="M8 19l2-2 2 2 2-2 2 2v-4.5H8V19z"/><path d="M8 7h8M8 10h5"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  external:
    '<path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M19 13v5a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h5"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 016.5 3H20v15.5H6.5A2.5 2.5 0 004 21z"/><path d="M4 5.5V21"/>',
  quote:
    '<path d="M9.5 6C6.5 7 5 9.4 5 12.5V18h5v-6H7.5c0-2 .8-3.3 2.8-4L9.5 6zM19 6c-3 1-4.5 3.4-4.5 6.5V18h5v-6h-2.5c0-2 .8-3.3 2.8-4L19 6z"/>',
  user: '<circle cx="12" cy="8.5" r="3.6"/><path d="M4.5 20a7.5 7.5 0 0115 0"/>',
  logout: '<path d="M15 4h2.5A2.5 2.5 0 0120 6.5v11a2.5 2.5 0 01-2.5 2.5H15"/><path d="M10 16l-4-4 4-4M6 12h10"/>',
  lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 018 0v2.5"/>',
  eyeOff: '<path d="M3 3l18 18"/><path d="M10.6 6A9.9 9.9 0 0112 5.5C18 5.5 21.5 12 21.5 12a17 17 0 01-3.2 4.1M6.6 7.6A16.6 16.6 0 002.5 12S6 18.5 12 18.5a9.7 9.7 0 004.1-.9"/><path d="M9.9 9.9a3 3 0 004.2 4.2"/>',
  camera:
    '<path d="M4 8.5A2.5 2.5 0 016.5 6H9l1.2-1.8h3.6L15 6h2.5A2.5 2.5 0 0120 8.5v8a2.5 2.5 0 01-2.5 2.5h-11A2.5 2.5 0 014 16.5z"/><circle cx="12" cy="12.5" r="3"/>'
};

export function icon(name, cls = 'h-5 w-5') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="${cls}" aria-hidden="true">${
    ICONS[name] ?? ''
  }</svg>`;
}
