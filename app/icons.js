const PATHS={
  scan:'M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3M4 12h16',
  book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5Q17 3 12 6v15',
  pin:'M20 10c0 5.3-8 12-8 12S4 15.3 4 10a8 8 0 1 1 16 0 M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  chevron:'m6 9 6 6 6-6',
  right:'m9 6 6 6-6 6',
  arrow:'M4 12h16m-6-6 6 6-6 6',
  back:'M20 12H4m6-6-6 6 6 6',
  upload:'M12 16V3m-5 5 5-5 5 5M4 14v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5',
  camera:'M3.5 7h3L9 4h6l2.5 3h3A1.5 1.5 0 0 1 22 8.5v10a1.5 1.5 0 0 1-1.5 1.5h-17A1.5 1.5 0 0 1 2 18.5v-10A1.5 1.5 0 0 1 3.5 7 M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  shield:'M12 2 3.5 5.5V11c0 5.5 4.5 9.4 8.5 11 4-1.6 8.5-5.5 8.5-11V5.5L12 2ZM8.5 12l2.5 2.5 5-5',
  spark:'m10 4 2.4 6.6L19 13l-6.6 2.4L10 22l-2.4-6.6L1 13l6.6-2.4L10 4ZM19 2v6m-3-3h6',
  leaf:'M5 19C-1 5 14 8 21 2c1 16-6 21-16 17ZM3 22l11-11',
  close:'M6 6l12 12M18 6 6 18',
  check:'m5 12 4 4L19 6',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
  target:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM12 1v4m0 14v4M1 12h4m14 0h4M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  external:'M14 4h6v6M20 4l-9 9m-1-9H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-5',
  call:'M7 3H4a1 1 0 0 0-1 1C3 13 11 21 20 21a1 1 0 0 0 1-1v-3l-5-2-2 2a16 16 0 0 1-7-7l2-2Z',
  warning:'M10.2 4a2 2 0 0 1 3.6 0l8 14a2 2 0 0 1-1.8 3H4a2 2 0 0 1-1.8-3l8-14ZM12 9v4m0 4h.01',
  info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 11v5m0-9h.01',
  recycle:'m6 9 3.8-6a2.5 2.5 0 0 1 4.4 0L18 9m-5-1 5 1 1-5m1 8 2 4a2.5 2.5 0 0 1-2.2 3.5h-7M16 16l-3.5 3.5L16 23M9 19.5H4.2A2.5 2.5 0 0 1 2 16l3-5m-4 1 4-1 1 4',
  list:'M10 5h11m-11 7h11m-11 7h11M3 5l1 1 2-2m-3 8 1 1 2-2m-3 8 1 1 2-2',
  map:'M3 6 9 3l6 3 6-3v15l-6 3-6-3-6 3ZM9 3v15m6-12v15',
  image:'M3 5q0-2 2-2h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2ZM3 17l6-6 6 6m-2-2 4-4 4 4M16 7h.1',
  lock:'M6 10h12q1 0 1 1v9q0 1-1 1H6q-1 0-1-1v-9q0-1 1-1ZM8 10V7a4 4 0 0 1 8 0v3m-4 5v2'
};
function icon(name){
  return '<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+PATHS[name]+'"/></svg>';
}
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
