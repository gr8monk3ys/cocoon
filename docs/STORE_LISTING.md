# Chrome Web Store submission kit

Copy/paste content for the Web Store developer dashboard, then the go-live
checklist. `src/lib/domainConsistency.test.ts` keeps the version and summary
here equal to `public/manifest.json`.

## Basics

- **Name:** Cocoon
- **Version:** 1.0.0 (must match `public/manifest.json`)
- **Category:** Accessibility (alt: Well-being)
- **Language:** English

## Summary (≤132 chars)

The store takes this from `description` in `public/manifest.json`; the dashboard
has no field for it.

> Privacy-first browsing support for neurodivergent and mental-health needs — calm feeds, sensory controls, and a grounding tool.

## Detailed description

> Cocoon helps reduce online overwhelm. It runs entirely on your device — no
> accounts, no analytics, no cloud transmission of browsing content.
>
> Features:
> • Profile presets — ADHD, Autism, Anxiety, and Custom
> • Sensory controls — dark mode and reduced motion
> • Feed cleaner — hides algorithmic feed surfaces on supported social platforms
> • Per-site overrides — turn the feed cleaner on/off per supported domain
> • Scenario quick-switches — Focus, Low stimulation, Calm reset, and Social
>   guardrails modes that end on a timer you choose, or when you say, and
>   restore your baseline
> • Adaptive suggestions — optional, transparent per-domain and per-schedule
>   profile suggestions (suggest-only by default)
> • Grounding overlay — a quick breathing + 5-4-3-2-1 grounding flow
>
> Supported sites: x.com / twitter.com, facebook.com, instagram.com,
> youtube.com, reddit.com, tiktok.com. On Instagram and Facebook the strongest
> setting also hides Reels, Stories, Explore/Watch and the suggestion rails.
>
> All settings are stored locally with chrome.storage.local and never leave your
> browser.

## Single purpose (required)

> Cocoon reduces sensory and algorithmic overwhelm while browsing supported
> social websites, by applying user-controlled visual adaptations (dark mode,
> reduced motion, feed hiding) and offering an on-demand grounding exercise.

## Permission justifications (required)

- **storage** — Persist the user's own settings (profile, toggles, per-site
  overrides) locally on the device. No data leaves the browser.
- **activeTab** — When the user opens the popup, read only the active tab's
  hostname to show the correct per-site feed-cleaner control.
- **alarms** — Schedule a single timer so a duration-limited scenario
  quick-switch automatically ends and restores the user's baseline settings.
- **host permissions (the 7 supported social domains)** — Inject the content
  script that applies the selected visual adaptations on those sites only. No
  `<all_urls>`; the extension does nothing on other sites.
- **Remote code:** answer **No, I am not using remote code**. Every script and
  every rule ships in the package, and the bundle makes no network requests.

## Data usage disclosures (Privacy practices tab)

- Does it collect user data? **No** personally identifiable data, no analytics,
  no remote transmission.
- Stored locally only: user-configured settings, and which supported sites have
  already shown a Cocoon notice (so it is not repeated).
- Check the certifications: not sold to third parties; not used for unrelated
  purposes; not used for creditworthiness/lending.

## Privacy policy URL (required)

Published by GitHub Pages from `docs/` (`.github/workflows/pages.yml`, on every
push to `main` that touches `docs/`, or by hand via **Run workflow**):

- Homepage: `https://cocoon.lscaturchio.xyz/`
- Privacy: `https://cocoon.lscaturchio.xyz/privacy/`
- Support: `https://cocoon.lscaturchio.xyz/support/`

The pages carry this address in their canonical links, sitemap and sharing cards
(`src/site.test.ts` pins it), so the custom domain has to work before you submit.

## Assets to upload

- **Store icon:** 128×128 — use `public/icons/icon-128.png`.
- **Screenshots and promo tiles:** all four assets in `docs/assets/store/` are
  **generated** — run `npm run screenshots`.

  ```
  screenshot-popup.png     1280×800
  screenshot-options.png   1280×800
  promo-440x280.png          440×280
  promo-1400x560.png        1400×560
  ```

  The script builds `dist/`, renders the real popup and options pages in
  headless Chrome against a stubbed `chrome` API, and frames them. Rerun it
  after any UI or icon change — these were previously hand-captured and went
  stale silently, still showing boxed cards, native form controls and the old
  coin-stack mark long after the redesign.

  Add a before/after of a cleaned feed during manual domain QA if possible.
- **Small promo tile:** `docs/assets/store/promo-440x280.png`.
- **Marquee promo tile (optional):** `docs/assets/store/promo-1400x560.png`.

## Go-live checklist

Cocoon has no server, account system, environment variables or API keys, so
there is nothing to configure beyond the settings named here.

**Repository and site**

1. Unarchive the repository: GitHub → Settings → General → Danger Zone. While it
   is archived no workflow runs and nobody can open a support issue.
2. Settings → Pages: **Source** is *GitHub Actions*, **Custom domain** is
   `cocoon.lscaturchio.xyz`, **Enforce HTTPS** is on.
3. Cloudflare DNS for `lscaturchio.xyz`: a `CNAME` record named `cocoon` pointing
   at `gr8monk3ys.github.io`, proxy status **DNS only**. Proxied, GitHub cannot
   issue the certificate and visitors get a `525`.
4. Actions → **Pages** → **Run workflow**, then open the privacy and support
   addresses above in a private window.
5. Settings → General → Features: **Issues** is on; the support page links there.

**Package**

6. `npm run check` is green (it needs Playwright's Chromium:
   `npx playwright install chromium`).
7. `npm run package:extension` writes `artifacts/cocoon-v<version>.zip`.
8. Load `dist/` unpacked and try each supported site signed in: feed hidden, an
   opened post still visible with no "layout may have changed" notice, dark
   mode, reduced motion, grounding overlay, the popup's current-site control.
   The fixtures cannot catch a site that changed its markup since.
9. `npm run screenshots` if the popup or settings page changed.

**Chrome Web Store developer dashboard**

10. Register the developer account (one-time fee, two-step verification on the
    Google account), then on **Account** set the publisher name, verify the
    contact email and make the trader / non-trader declaration.
11. **Add new item** and upload the zip.
12. **Store listing**: detailed description, category, language, icon, screenshots
    and small promo tile from above; homepage and support URLs as above.
13. **Privacy practices**: single purpose, each permission justification, remote
    code, data usage certifications and the privacy policy URL, all from above.
14. **Distribution**: free, public, all regions. Submit for review.

**After it is approved**

15. Put the listing's address in the README, `docs/index.html`, `docs/llms.txt`
    and the support page's Install section, which all say "not on the Chrome Web
    Store yet".
16. For each later release, raise the version in `package.json`,
    `public/manifest.json` and this file; packaging stops if the first two differ.
