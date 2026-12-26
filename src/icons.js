const paths = {
  search:'<circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6M7 10q0-3 3-3"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  back:'<path d="M4 4v7h7M4 11a8 8 0 1 1 2 8"/>',
  arrow:'<path d="M3 12h17m-7-7 7 7-7 7"/>',
  rules:'<path d="M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1v14"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 7 0 0 1 16 0"/>',
  star:'<path fill="currentColor" stroke="none" d="m12 1 3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1Z"/>',
  lock:'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3M12 14v3"/>'
}
export const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`
