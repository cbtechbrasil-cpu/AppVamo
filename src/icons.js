const paths = {
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  arrowUp: '<path d="M6 18L18 6M6 6h12v12"/>',
  back: '<path d="M19 12H5m6-6-6 6 6 6"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  search: '<circle cx="10.7" cy="10.7" r="6.7"/><path d="m16 16 4.5 4.5"/>',
  pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.3"/>',
  locate:
    '<circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.5"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/>',
  home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-8H9v8H4a1 1 0 0 1-1-1Z"/>',
  work: '<rect x="3" y="7" width="18" height="14" rx="3"/><path d="M8 7V4h8v3M3 12l9 3 9-3m-9 1v4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  calendar:
    '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 4h2m4 0h2m-8 3h2"/>',
  trips:
    '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2Z"/><path d="M9 7h6m-6 4h6m-6 4h3"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4 2c-1 .5-1.5 1-1.5 2m0 3h.01"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="m14 5 5 5M4 20l5-1L21 7l-5-5L4 14Z"/>',
  wallet:
    '<path d="M20 8V5a2 2 0 0 0-2-2H5a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h15V8H5a2 2 0 0 1 0-4"/><path d="M20 12h-5v5h5m-4-2.5h.01"/>',
  shield:
    '<path d="M12 2 3 6v6c0 5 9 10 9 10s9-5 9-10V6Z"/><path d="m8 12 3 3 5-6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',
  star: '<path d="m12 2 3.1 6.3 7 .9-5.1 4.9 1.2 7L12 17.8l-6.2 3.3 1.2-7-5.1-4.9 7-.9Z"/>',
  bolt: '<path d="m13 2-9 12h7l-1 8 10-13h-8Z"/>',
  refresh:
    '<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5 8a8 8 0 0 1 13-3l2 3M4 16l2 3a8 8 0 0 0 13-3"/>',
  leaf: '<path d="M20 3c-8 0-16 3-16 10a7 7 0 0 0 12 5c4-4 4-10 4-15Z"/><path d="M3 22 16 9"/>',
  route:
    '<circle cx="6" cy="5" r="2"/><circle cx="18" cy="19" r="2"/><path d="M8 5h7a4 4 0 0 1 0 8H9a3 3 0 0 0 0 6h7"/>',
};

export function icon(name, className = "") {
  return `<svg class="icon ${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.pin}</svg>`;
}

export function car(kind = "standard") {
  const fill =
    kind === "electric"
      ? "#d6e8b0"
      : kind === "comfort"
        ? "#33463e"
        : "#f3f4eb";
  return `<svg class="car-art" viewBox="0 0 160 85" fill="none" aria-hidden="true"><ellipse cx="81" cy="72" rx="63" ry="6" fill="#16382b16"/><path d="m18 48 14-9 15-22h50l24 22 20 7 6 18H13Z" fill="${fill}" stroke="#829187" stroke-width="1.5"/><path d="M49 22h22v19H36Zm28 0h18l21 19H77Z" fill="#66817a"/><path d="m45 25-7 12h29V25Z" fill="#9db3ab" opacity=".5"/><path d="M18 48h17m86 0h17" stroke="#fffbe1" stroke-width="5"/><circle cx="39" cy="63" r="13" fill="#223a31"/><circle cx="39" cy="63" r="6" fill="#b6c3b7"/><circle cx="122" cy="63" r="13" fill="#223a31"/><circle cx="122" cy="63" r="6" fill="#b6c3b7"/><path d="M76 47h8" stroke="#88978b" stroke-width="2"/></svg>`;
}
