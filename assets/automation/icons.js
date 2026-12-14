const icons={mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5 2 2 5-5"/>',
users:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2m1-15a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v1"/>',
chat:'<path d="M21 11a8 8 0 0 1-8 8H5l-3 3 2-7a8 8 0 1 1 17-4Z"/><path d="M8 11h.01M12 11h.01M16 11h.01"/>',
task:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M9 12l2 2 4-5m-6 9h6"/>',
record:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8m-8 4h8m-8 4h5"/>'};
 export const icon=name=>`<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name]||icons.record}</svg>`;
