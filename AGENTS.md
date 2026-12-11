# cocoon

## How we work

`.claude/settings.json` loads four plugins from the `lorenzos-claude-code`
marketplace (gr8monk3ys/skills), in every clone and every cloud session. Use
them every time, not only when one happens to trigger:

- **Matt Pocock's skills** (`mattpocock-skills`) for the engineering process:
  `grilling` before building something new, `tdd` for any behaviour change,
  `diagnosing-bugs` for bugs, `code-review` before calling work done and `pr`
  for the PR body. Prefer them over overlapping skills from other plugins.
- **Impeccable** for any UI, layout, styling or on-screen copy: run
  `/impeccable critique` or `/impeccable audit` on it before you're done.
- **Ponytail** is always on: the simplest code that works, no unrequested
  abstractions or dependencies. Run `ponytail-review` on the diff before
  opening a PR and cut what the task didn't need.
- **Plan first:** anything bigger than a quick fix starts as a one-page plan
  in `docs/plans/` (skill `plan-first`), then a fresh context builds from it.
- **Prove it:** a failing test first, `./scripts/verify` green, and the change
  seen running, with desktop and phone screenshots for UI (skill `prove-it`).
  Set up what is missing yourself; stop only for a credential, API key or
  device.
- **Merging:** a green PR merges itself through the merge gate once
  `./scripts/verify` is green and the Claude review passed its head. Register
  the repo in orchestrator's `repos.yml` with `allow_reviewed: true`.
- **Point of view:** `DESIGN.md` says what the UI looks like and what it
  refuses to look like; read it before styling anything.
- **Secrets:** `.claude/settings.json` denies reading `.env` files and keys
  (examples and templates stay readable). Ask for a value; never work around
  the rule with a shell command.
- **Personal notes** go in `CLAUDE.local.md` (gitignored).
- **Tests:** `./scripts/verify` is the fast gate (`npm run check` minus the
  build, the Playwright e2e and the audit: `npm ci`, lint, typecheck,
  depcruise, Vitest). A hook runs it before a session can finish and won't let
  it end while it fails. Still run `npm run check` before a PR; it is what CI
  enforces, step by step in `AGENTS.md`. Never skip, weaken or delete a test
  to get it green.

## Agent skills

### Issue tracker

GitHub Issues on `gr8monk3ys/cocoon`, via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The five canonical roles, label string equal to role name. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.

## Agent instructions

Cocoon is a Manifest V3 Chrome extension (React + TypeScript, built with
Vite, tested with Vitest). See `README.md` for feature/architecture context
and `docs/CI.md` for what CI actually runs.

## Setup

```bash
npm install
```

## Verify

Run the full local gate before considering any change done — it's the same
one CI enforces as the required status check:

```bash
npm run check   # lint + typecheck + depcruise + test + build + e2e + production-dep audit
```

`npm run check` runs, in order:

1. `npm run lint` — `eslint .`
2. `npm run typecheck` — `tsc --noEmit` (strict, `noUncheckedIndexedAccess`)
3. `npm run depcruise` — dependency-cruiser: no cycles, shared `lib/`/`rules/` never import UI surfaces
4. `npm test` — `vitest run`
5. `npm run build` — `tsc --noEmit && vite build && vite build --config vite.content.config.ts`
6. `npm run e2e` — Playwright
7. `npm audit --omit=dev --audit-level=moderate` — blocking for production
   dependencies only (a separate full-tree audit in CI is informational)

Each step can also be run individually while iterating:

```bash
npm run lint
npm test
npm run build
```

Every step must pass (audit: zero moderate+ vulnerabilities in production
dependencies) before a change is considered complete.

## Notes for agents

- No test/e2e browser harness beyond Vitest + `jsdom`/Testing Library; UI
  behavior is covered by DOM-level interaction tests under `src/**/*.test.*`.
- Keep new/changed logic covered by a Vitest test in the same area as the
  code (see existing `*.test.ts`/`*.test.tsx` files for the pattern).
- Manual QA items (cross-site selector checks, screen-reader passes) are
  tracked in `README.md`'s launch checklist and `docs/DOMAIN_QA_TEMPLATE.md`
  / `docs/ACCESSIBILITY_CHECKLIST.md` — these are not agent-runnable and are
  out of scope for automated verification.
