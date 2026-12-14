const paths = {
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h1"/>',
  print: '<path d="M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6zM17 11.5h1"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/>',
  rss: '<circle cx="5" cy="19" r="1" fill="currentColor"/><path d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16"/>',
  file: '<path d="M5 2h10l5 5v15H5zM14 2v6h6M9 12h7M9 16h5"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  list: '<path d="M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13"/>',
  search: '<circle cx="10.5" cy="10.5" r="7.3"/><path d="m16 16 5 5"/>',
  arrow: '<path d="M3 12h18m-7-7 7 7-7 7"/>',
  external: '<path d="M5 19 19 5H6m13 0v13"/>',
  moon: '<path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  close: '<path d="M5 5l14 14M5 19 19 5"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  cap: '<path d="m1 9 11-5 11 5-11 5L1 9Zm4 2v5c4 4 10 4 14 0v-5m3-1v6"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  book: '<path d="M2 5q5-2 10 1 5-3 10-1v15q-5-2-10 1-5-3-10-1V5Zm10 1v15"/>',
  github: '<path fill="currentColor" stroke="none" d="M12 .8a11.5 11.5 0 0 0-3.63 22.41c.57.11.78-.25.78-.55v-2.23c-3.2.69-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.68-1.28-1.68-1.04-.72.08-.71.08-.71 1.15.08 1.76 1.19 1.76 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.25.45-2.28 1.19-3.09-.12-.3-.51-1.47.11-3.05 0 0 .97-.31 3.16 1.18a10.9 10.9 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.58.23 2.75.11 3.05.75.81 1.2 1.84 1.2 3.09 0 4.42-2.69 5.4-5.26 5.68.42.36.78 1.06.78 2.14v3.26c0 .3.21.67.8.55A11.5 11.5 0 0 0 12 .8Z"/>',
};
export const icon = name => `<svg class="icon ${name}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;

const pixels = {
  experience: '<path fill="#1c1d2b" d="M3 1h2v2h7v2h9v10h-9v-2H5v10H3z"/><path fill="#ff7750" d="M5 5h6v2h8v6h-6v-2H5z"/><path fill="#ffc944" d="M5 5h6v2H5z"/>',
  lab: '<path fill="#1c1d2b" d="M7 1h10v2h-1v7h2v2h2v3h2v6h-2v2H4v-2H2v-6h2v-3h2v-2h2V3H7z"/><path fill="#fff" d="M10 3h4v8h2v3H8v-3h2z"/><path fill="#5ddbbe" d="M6 14h12v2h2v5H4v-5h2z"/><path fill="#fff" d="M7 16h2v2H7zm6 2h2v2h-2z"/><path fill="#208f87" d="M10 10h2v2h-2z"/>',
  award: '<path fill="#1c1d2b" d="M5 2h14v2h4v7h-2v2h-4v2h-3v4h4v2h2v2H4v-2h2v-2h4v-4H7v-2H3v-2H1V4h4zm0 4H3v3h2zm14 0v3h2V6z" fill-rule="evenodd"/><path fill="#ffcb33" d="M7 4h10v7h-2v2H9v-2H7zm4 9h2v6h-2zm-3 7h8v1H8z"/><path fill="#fffad7" d="M8 5h2v5H8z"/>',
  school: '<path fill="#1c1d2b" d="M10 1h4v2h4v2h4v2h2v4h-3v8h2v3H1v-3h2v-8H0V7h2V5h4V3h4z"/><path fill="#83b9ff" d="M3 7h4V5h4V3h2v2h4v2h4v2H3zM5 11h3v8H5zm6 0h2v8h-2zm5 0h3v8h-3z"/><path fill="#ffcf38" d="M10 6h4v2h-4z"/>',
  laptop: '<path fill="#1c1d2b" d="M4 2h16v2h2v13h2v4h-2v1H2v-1H0v-4h2V4h2z"/><path fill="#87dcc1" d="M4 4h16v12H4z"/><path fill="#1c1d2b" d="M6 7h2v2h2v2H8v2H6v-2h2V9H6zm5 4h5v2h-5z"/><path fill="#ffe7bc" d="M3 18h18v2H3z"/>',
  blog: '<path fill="#1c1d2b" d="M4 1h15v2h2v17h-2v2H4v-2H2V3h2z"/><path fill="#ffc734" d="M4 3h15v13H4z"/><path fill="#fa8f34" d="M4 3h3v13H4z"/><path fill="#fffbea" d="M4 18h15v2H4zM9 6h8v4H9z"/><path fill="#1c1d2b" d="M10 7h6v1h-6zm3 10h3v6l-1.5-1-1.5 1z"/>',
  projects: '<path fill="#1c1d2b" d="M1 4h2V2h7v2h11v2h2v14h-2v2H3v-2H1z"/><path fill="#ed8f22" d="M3 4h6v2h12v3H3z"/><path fill="#fff" d="M5 7h14v3H5z"/><path fill="#ffd040" d="M3 10h18v10H3z"/><path fill="#fff1a0" d="M3 10h18v2H3z"/>',
  star: '<path fill="#252436" d="M10 0h4v5h2v2h2v2h5v5h-5v2h-2v2h-2v5h-4v-5H8v-2H6v-2H1V9h5V7h2V5h2z"/><path fill="#ffce32" d="M12 4l2 5 6 3-6 2-2 6-2-6-6-2 6-3z"/>'
};
export const pixel = name => `<svg class="pixel pixel-${name}" viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true">${pixels[name]}</svg>`;
