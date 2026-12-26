/**
 * Stand-in for the extension APIs, inlined by generate-store-screenshots.mjs
 * into the popup and options pages: they call chrome.* on load, so they cannot
 * render in a plain browser. src/screenshotStub.test.ts loads both pages on it,
 * so a page that starts using another API fails there, not as a blank PNG.
 *
 * It also pins the light palette. Screenshots must not depend on whatever
 * colour scheme the machine running the script happens to use.
 */
const store = {};
globalThis.chrome = {
  storage: {
    local: {
      get: () => Promise.resolve(store),
      set: (v) => { Object.assign(store, v); return Promise.resolve(); }
    },
    onChanged: { addListener: () => {}, removeListener: () => {} }
  },
  tabs: {
    query: () => Promise.resolve([{ id: 1, url: "https://x.com/home" }]),
    sendMessage: () => Promise.resolve()
  },
  runtime: { sendMessage: () => Promise.resolve(), lastError: null },
  alarms: { create: () => {}, clear: () => {} }
};
globalThis.document.documentElement.style.colorScheme = "light";
globalThis.addEventListener("DOMContentLoaded", () => {
  const s = globalThis.document.documentElement.style;
  Object.entries({
    "--cocoon-ink": "#20264a", "--cocoon-muted": "#5a6180",
    "--cocoon-bg": "#ffffff", "--cocoon-surface": "#ffffff",
    "--cocoon-border": "#d8dcef", "--cocoon-field": "#ffffff",
    "--cocoon-primary": "#3b4ac4", "--cocoon-primary-soft": "#eef1fe",
    "--cocoon-primary-soft-border": "#c7cdf4", "--cocoon-focus": "#636efa",
    "--cocoon-teal-ink": "#17706b", "--cocoon-btn-bg": "#3b4ac4",
    "--cocoon-btn-ink": "#ffffff",
    "--cocoon-chevron": "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1.5 6 6.5 11 1.5' fill='none' stroke='%235a6180' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E\")",
    "--cocoon-check": "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='10' viewBox='0 0 12 10'%3E%3Cpath d='M1 5.2 4.3 8.5 11 1.5' fill='none' stroke='%23ffffff' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E\")"
  }).forEach(([k, v]) => s.setProperty(k, v));
});
