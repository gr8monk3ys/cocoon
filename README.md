# Cocoon

A Chrome extension that takes the feed out of social media and leaves the rest. You can still search, open a post, or read a message. The endless part is gone.

[Site](https://cocoon.lscaturchio.xyz/) · [Privacy](https://cocoon.lscaturchio.xyz/privacy/) · [Support](https://cocoon.lscaturchio.xyz/support/)

![The Cocoon popup: a profile menu set to ADHD, feed intensity set to Limited, switches for dark mode, reduced motion and the grounding overlay, and four timed scenarios](docs/assets/store/screenshot-popup.png)

It works on X, Facebook, Instagram, YouTube, Reddit and TikTok, and asks Chrome for access to no other site. No account, no analytics, no network requests. Your settings stay in your browser.

Extensions like this one break quietly: a site changes its layout and the feed comes back. When Cocoon finds nothing to hide where a feed should be, it says so on the page.

## Install

It is not in the Chrome Web Store yet, so you build it. You need Node and Chrome.

```bash
git clone https://github.com/gr8monk3ys/cocoon.git
cd cocoon
npm install && npm run build
```

Open `chrome://extensions`, turn on **Developer mode**, press **Load unpacked** and pick the `dist/` folder. Reload any of the six sites you already had open.

## What it does

- **Feed intensity.** Full leaves the site alone. Limited hides the main feed. None also hides Reels, Shorts, Stories, Explore and the suggestion rails, where a site has them. You can switch the cleaner off for one site.
- **Profiles.** ADHD, Autism, Anxiety and Custom. They are starting points, not treatment, and [the reasons behind each one](docs/PROFILE_RATIONALE.md) are written down.
- **Less to look at.** Reduced motion, and a dark mode that inverts colours. For proper dark themes use Dark Reader.
- **Grounding.** A breathing timer with no animation, and the 5-4-3-2-1 exercise, one click away.
- **Scenarios.** Focus, Low stimulation, Calm reset and Social guardrails, for 15, 30 or 60 minutes. Your own settings come back when the time is up.
- **Suggestions**, off by default. Cocoon can suggest a profile by site or by hour.

## Limits

- Everything runs on those six sites only, the dark mode and the grounding tool included.
- A redesign can still break a rule until I fix it. If you see the notice, please [open an issue](https://github.com/gr8monk3ys/cocoon/issues).
- Cocoon is not medical care. If you are in crisis, contact your local emergency services or crisis line.

## How a feed gets hidden

Each site has one short file of rules in [`src/rules/`](src/rules). A rule is a selector, the gentlest intensity that switches it on, and the kinds of page it applies to:

```ts
{
  id: "instagram.feedPosts",
  label: "Home feed posts",
  intensity: "limited",
  selector: "main article",
  paths: ["home"]
}
```

`paths` is why a post you opened yourself stays visible. The same files drive the stylesheet, the layout check, the permissions test and the end-to-end tests, so there is one place to fix when a site changes.

<details>
<summary>From rules to the page, and how it is tested</summary>

From that list `planPage` (`src/lib/pagePlan.ts`) computes a **page plan** —
one pure call that resolves the host, applies any per-site override,
classifies the page kind and returns the stylesheet to inject, the rules to
mark, and the rules whose absence would mean rot. `src/lib/pageDom.ts` is the
only module that then touches the page. Path-scoped rules are gated on a
`data-cocoon-path` attribute stamped on `<html>` and re-stamped as the SPA
navigates, so an opened Instagram post is never hidden by the home-feed rule.
The same plan drives the selector-rot check (rules flagged `mayBeAbsent` are
excused, and `expectedOn` names the pages a feed lives on), the manifest
host-permission consistency test, and the e2e suite: `e2e/fixtures/<host>.html` mirrors each site's live markup, and `npm run e2e`
checks every rule matches its fixture,
the generated CSS parses in Chromium with zero dropped rules, and then loads
the **built** extension into Chromium with each fixture served at the real
host URL and asserts the feed is actually hidden. Fixtures are hand-written
snapshots, so they catch bad rule edits; live drift is what the in-page banner
is for.

The Instagram and Facebook rules came from [feedless](https://github.com/gr8monk3ys/feedless), a Meta-only extension that was merged into this one and archived. Facebook's feed is found by its screen-reader heading, because Facebook dropped `role="feed"` in 2026.

</details>

<details>
<summary>Source layout</summary>

- `public/manifest.json` — MV3 manifest; hosts must match `src/rules`
- `src/rules/` — per-host feed rules (the thing to edit when a site changes)
- `src/lib/pagePlan.ts` — `planPage()`: the whole page decision, pure
- `src/lib/pageDom.ts` — the only module that writes to the page
- `src/lib/marker.ts` — MutationObserver that stamps text-identified units
- `src/lib/banner.ts`, `src/lib/grounding.ts` — the two in-page UI surfaces
- `src/lib/settings.ts` — typed settings; `commitSettings()` is the one write path
- `src/lib/store.ts` — every `chrome.storage` read and write
- `src/content.ts` — bootstrap: plan on load, re-plan as the SPA navigates
- `src/popup/`, `src/options/` — React UIs
- `e2e/` — fixtures and Playwright specs

[GLOSSARY.md](GLOSSARY.md) defines the words used in the code: intensity, override, page kind, marker, rot, page plan, commit.

</details>

## Development

```bash
npm run check               # lint, types, import boundaries, unit tests, build, e2e, audit
npm test                    # unit tests only
npm run e2e                 # Playwright, on fixtures and the built extension; build first
npm run package:extension   # zip dist/ for the store
```

CI runs the same steps on every pull request. [docs/STORE_LISTING.md](docs/STORE_LISTING.md) has the store submission and the go-live checklist.

## License

GPL-3.0, see [LICENSE](LICENSE). Made by [Lorenzo Scaturchio](https://lscaturchio.xyz).
