---
name: verify
description: Builds the Cocoon extension into dist/ and loads it into Playwright's Chromium against the host fixtures to confirm the content script hides each feed.
---

# Verify Cocoon

Cocoon is a Manifest V3 extension: there is no server. "Running" it means
loading the built `dist/` into Chromium.

1. Install (needs Playwright's pinned Chromium; `npx playwright install chromium` if it is missing):

   ```bash
   npm ci
   ```

2. Build the popup/options/background bundle and the content script:

   ```bash
   npm run build
   ```

   Expect `dist/manifest.json`, `dist/popup.html` and `dist/assets/content.js`.

3. Load the built extension and exercise it:

   ```bash
   npx playwright test e2e/extension.spec.ts
   ```

   Each of the 6 sites is served its `e2e/fixtures/<site>.html` at the real
   URL. Expect `7 passed`: one "the built content script hides the feed at the
   default intensity" per site plus the Instagram post-page test. Skipped
   tests mean `dist/` was not built.

4. Nothing to stop: Playwright closes Chromium and removes its temp profile.

For a popup or options change, also look at it: `npm run dev` and open
`http://localhost:5173/popup.html` (stop with Ctrl-C).
